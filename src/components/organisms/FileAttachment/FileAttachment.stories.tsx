import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';
import { spreadsheetGrid } from '@/test-utils/spreadsheetGrid';
import { FileAttachment } from './FileAttachment';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const csv = 'id,reference,date,quantity\nROW-07,PR-002,2026-11-14,12';
const fileRoute = (reference: string) => `/aiWorkflow/documents/file?documentRef=${encodeURIComponent(reference)}`;
const src = fileRoute('aiwfdoc_3f9c');

/** A reference that isn't one of this company's files: the route answers 400. */
const missing = fileRoute('aiwfdoc_missing');

/** Serves the file route the way pistachio does: the bytes with their type, or 400 for `missing`. */
function mockFileRoute() {
  const real = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (!String(input).includes('/aiWorkflow/documents/file?')) return real(input, init);
    if (String(input).endsWith(missing)) {
      const body = {
        error: 'INVALID_ARGUMENT',
        message: 'documentRef is not one of this company’s files.',
        data: null,
      };
      return new Response(JSON.stringify(body), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
  }) as typeof fetch;
  return () => {
    globalThis.fetch = real;
  };
}

/** The file route is mocked in every story. */
const meta = {
  component: FileAttachment,
  args: { name: 'project-data.csv', details: '1 record', src, onChange: fn(), onError: fn() },
  beforeEach: () => mockFileRoute(),
} satisfies Meta<typeof FileAttachment>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An Excel or CSV file with `src` opens in a side panel as a spreadsheet, with its own download button. */
export const Default: Story = {
  parameters: figma('17021-31'),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: 'Download project-data.csv' })).toHaveAttribute('href', src);
    await userEvent.click(canvas.getByRole('button', { name: /^Open project-data\.csv/ }));

    const panel = await screen.findByRole('region', { name: 'project-data.csv' });
    // SheetJS loads on first use: allow for a busy test run, as the Spreadsheet stories do.
    const bar = await screen.findByRole('textbox', { name: 'Selected cell value' });
    await waitFor(() => expect(bar).toHaveValue('ROW-07'), { timeout: 10_000 });
    const grid = await spreadsheetGrid(panel);
    grid.press(['ArrowRight']);
    await waitFor(() => expect(bar).toHaveValue('PR-002'));
    await expect(screen.getByRole('link', { name: 'Download Excel' })).toHaveAttribute('href', src);

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(panel).not.toBeInTheDocument());
    await expect(canvas.getByRole('button', { name: /^Open project-data\.csv/ })).toHaveFocus();
  },
};

/**
 * Selecting cells sends a `select` event: the reference as text, and the `id` of an empty element kept beside the
 * cells, where the host can put its composer. Closing the panel sends null.
 */
export const SelectCells: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Open project-data\.csv/ }));
    const grid = await spreadsheetGrid(await screen.findByRole('region', { name: 'project-data.csv' }));
    await expect(args.onChange).not.toHaveBeenCalled(); // the cell it opens on is not the user's selection

    grid.clickRow(2);
    const event = { fieldName: 'FileAttachment', component: 'FileAttachment', trigger: 'select', valid: true };
    // Hidden until there is a selection.
    const anchor = await screen.findByRole('group', { name: 'Selected cells' });
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith({
        ...event,
        value: { text: 'Cell A2 · id · project-data.csv', anchorId: anchor.id },
      }),
    );
    // Right under row 2: the letters (28), the first row (32), row 2 (33), then a gap.
    await expect(anchor.getBoundingClientRect().top - grid.panel.getBoundingClientRect().top).toBeCloseTo(97, 0);

    // Out of the way of the sort and filter menu.
    grid.openSortAndFilter();
    await waitFor(() => expect(anchor).not.toBeVisible());
    await userEvent.click(await screen.findByText('Cancel'));
    await waitFor(() => expect(anchor).toBeVisible());

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith({ ...event, value: null }));
  },
};

/**
 * Dragging the panel's edge changes its width, and the sheet's columns follow. The arrow keys do the same; double-click
 * goes back to half. In the chat, the conversation takes the rest of the width.
 */
export const ResizePanel: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Open project-data\.csv/ }));
    const panel = await screen.findByRole('region', { name: 'project-data.csv' });
    const grid = await spreadsheetGrid(panel);
    const edge = screen.getByRole('separator', { name: 'Resize panel', hidden: true });
    const half = panel.getBoundingClientRect();
    await expect(half.width).toBeCloseTo(window.innerWidth / 2, 0);

    const drag = (type: string, clientX: number) =>
      edge.dispatchEvent(new PointerEvent(type, { clientX, pointerId: 1, isPrimary: true, bubbles: true }));
    edge.setPointerCapture = () => {}; // the browser has no such pointer to capture
    drag('pointerdown', half.left);
    drag('pointermove', half.left - 80);
    await waitFor(() => expect(panel.getBoundingClientRect().left).toBeCloseTo(half.left - 80, 0));
    drag('pointerup', half.left - 80);
    await waitFor(() => expect(grid.panel.clientWidth).toBeGreaterThan(half.width));

    edge.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(panel.getBoundingClientRect().left).toBeGreaterThan(half.left - 80));
    await userEvent.dblClick(edge);
    await waitFor(() => expect(panel.getBoundingClientRect().width).toBeCloseTo(half.width, 0));
  },
};

/** A workbook a run made: its storage key has slashes, so the reference is URL-encoded. */
export const RunWorkbook: Story = {
  args: {
    name: 'recon.xlsx',
    details: '1,204 rows',
    src: fileRoute('ai-workflow/acme/ledger-recon/recon.xlsx'),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Download recon.xlsx' })).toHaveAttribute(
      'href',
      '/aiWorkflow/documents/file?documentRef=ai-workflow%2Facme%2Fledger-recon%2Frecon.xlsx',
    );
    await expect(canvas.getByRole('button', { name: /^Open recon\.xlsx/ })).toBeVisible();
  },
};

/**
 * When the file can't be read (here the route answers 400: not one of this company's files), the panel says why,
 * keeps the download and offers to try again.
 */
export const LoadFailed: Story = {
  args: { name: 'ledger.xlsx', details: '1.2 MB', src: missing },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Open ledger\.xlsx/ }));
    const alert = await screen.findByRole('alert');
    await expect(alert).toHaveTextContent('Couldn’t show this spreadsheet');
    await expect(alert).toHaveTextContent('This file isn’t available.');
    await expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(screen.getByRole('link', { name: 'Download Excel' })).toHaveAttribute('href', missing);
  },
};

/** Any other file keeps the plain download: its name opens nothing. */
export const OtherFile: Story = {
  args: { name: 'statement-q4.pdf', details: '482 KB' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Download statement-q4.pdf' })).toHaveAttribute('href', src);
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

/** Without `src` the tile shows the name and details only: nothing to open or download. */
export const WithoutSrc: Story = {
  args: { src: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('project-data.csv')).toBeVisible();
    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvas.queryByRole('link')).toBeNull();
  },
};

/** One compact line, as attachments in an email. A spreadsheet still opens. */
export const Chip: Story = {
  args: { name: 'ledger.xlsx', details: '1.2 MB', appearance: 'chip' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Open ledger\.xlsx/ })).toBeVisible();
  },
};

/** `name` is required. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { name: undefined as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileAttachment', kind: 'props' }),
    );
  },
};
