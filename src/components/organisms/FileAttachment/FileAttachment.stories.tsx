import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';
import { FileAttachment } from './FileAttachment';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const csv = 'id,reference,date,quantity\nROW-07,PR-002,2026-11-14,12';
const csvUrl = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;

const meta = {
  component: FileAttachment,
  args: { name: 'project-data.csv', details: '1 record', downloadUrl: csvUrl, onError: fn() },
} satisfies Meta<typeof FileAttachment>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An Excel or CSV file with a download opens in a side panel as a spreadsheet, with its own download button. */
export const Default: Story = {
  parameters: figma('17021-31'),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: 'Download project-data.csv' })).toHaveAttribute('download');
    await userEvent.click(canvas.getByRole('button', { name: /^Open project-data\.csv/ }));

    const panel = await screen.findByRole('dialog', { name: 'project-data.csv' });
    // SheetJS loads on first use and reads in a worker: allow for a busy test run, as the Spreadsheet stories do.
    await waitFor(() => expect(screen.getByRole('gridcell', { name: 'ROW-07' })).toBeVisible(), { timeout: 10_000 });
    await expect(screen.getByRole('link', { name: 'Download Excel' })).toHaveAttribute('href', csvUrl);

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(panel).not.toBeInTheDocument());
    await expect(canvas.getByRole('button', { name: /^Open project-data\.csv/ })).toHaveFocus();
  },
};

/**
 * When the file can't be read (here the server answers 404), the panel says why, keeps the download and offers to try
 * again. The endpoint is mocked.
 */
export const LoadFailed: Story = {
  args: { name: 'ledger.xlsx', details: '1.2 MB', downloadUrl: '/aiWorkflow/documents/aiwfdoc_3f9c/download' },
  beforeEach: () => {
    const real = globalThis.fetch;
    globalThis.fetch = (async () => new Response('', { status: 404 })) as typeof fetch;
    return () => {
      globalThis.fetch = real;
    };
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Open ledger\.xlsx/ }));
    const alert = await screen.findByRole('alert');
    await expect(alert).toHaveTextContent('Couldn’t show this spreadsheet');
    await expect(alert).toHaveTextContent('This file is no longer available.');
    // The panel fades in, so wait for it to be fully shown.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible());
    await expect(screen.getByRole('link', { name: 'Download Excel' })).toHaveAttribute(
      'href',
      '/aiWorkflow/documents/aiwfdoc_3f9c/download',
    );
  },
};

/** Any other file keeps the plain download: its name opens nothing. */
export const OtherFile: Story = {
  args: { name: 'statement-q4.pdf', details: '482 KB', downloadUrl: 'data:application/pdf,%25PDF-1.4' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Download statement-q4.pdf' })).toHaveAttribute('download');
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

/** Without a download from the host there is nothing to open. */
export const WithoutDownload: Story = {
  args: { downloadUrl: undefined },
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
