import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MIN_COLUMN_WIDTH } from '@/components/molecules/DataTableBase/DataTableBase';
import { DataTable } from './DataTable';

// jsdom has no canvas for Univer to draw on.
vi.mock('@/components/molecules/Spreadsheet/univerGrid', () => ({
  createGrid: () => ({ setWidths: () => {}, setDark: () => {}, dispose: () => {} }),
}));

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'amount', label: 'Amount', kind: 'number' as const },
];
const rows = [
  { value: 'a', cells: { name: { text: 'Acme', description: 'C-1' }, amount: '10' } },
  { value: 'b', cells: { name: 'Globex', amount: '20' } },
];

describe('DataTable', () => {
  it('right-aligns number columns', () => {
    render(<DataTable columns={columns} rows={rows} />);
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveClass('text-end');
    expect(screen.getByRole('cell', { name: '20' })).toHaveClass('text-end');
  });

  it('resizes a column by dragging the edge of its heading, and resets it on double-click', () => {
    const { container } = render(<DataTable columns={columns} rows={rows} />);
    const handle = screen.getByRole('columnheader', { name: 'Name' }).querySelector('[data-slot="column-resizer"]')!;
    // jsdom has no layout, so every column measures at the minimum width.
    fireEvent.pointerDown(handle, { button: 0, clientX: 100 });
    fireEvent.pointerMove(document, { clientX: 180 });
    fireEvent.pointerUp(document);
    const [name, amount] = container.querySelectorAll('col');
    expect(name).toHaveStyle({ width: `${MIN_COLUMN_WIDTH + 80}px` });
    // The last column takes whatever width is left, so the table never ends short of its box.
    expect(amount).not.toHaveAttribute('style');
    expect(screen.getByRole('table')).toHaveAttribute(
      'style',
      `table-layout: fixed; width: max(${2 * MIN_COLUMN_WIDTH + 80}px, 100%);`,
    );

    fireEvent.pointerMove(document, { clientX: 400 });
    expect(name).toHaveStyle({ width: `${MIN_COLUMN_WIDTH + 80}px` });

    fireEvent.doubleClick(handle);
    expect(name).toHaveStyle({ width: `${MIN_COLUMN_WIDTH}px` });
  });

  it('moves a column when its grip is dragged past the middle of a neighbour', () => {
    render(<DataTable columns={columns} rows={rows} />);
    const headings = screen.getAllByRole('columnheader');
    // jsdom has no layout: put Name at 0–100px and Amount at 100–200px.
    headings.forEach((th, index) => {
      th.getBoundingClientRect = () => ({ left: index * 100, right: index * 100 + 100 }) as DOMRect;
    });
    const grip = headings[0]!.querySelector('[data-slot="column-grip"]')!;
    const names = () => screen.getAllByRole('columnheader').map((th) => th.textContent);

    fireEvent.pointerDown(grip, { button: 0, clientX: 50 });
    fireEvent.pointerMove(document, { clientX: 140 });
    expect(names()).toEqual(['Name', 'Amount']);
    fireEvent.pointerMove(document, { clientX: 160 });
    fireEvent.pointerUp(document);
    expect(names()).toEqual(['Amount', 'Name']);
    expect(screen.getAllByRole('row')[2]!.textContent).toBe('20Globex');
  });
});

describe('DataTable files', () => {
  const href = '/aiWorkflow/documents/file?documentRef=aiwfdoc_3f9c';
  const files = (cell: object) => ({
    columns: [{ key: 'file', label: 'File' }],
    rows: [{ value: 'f', cells: { file: { text: 'ledger.csv', href, ...cell } } }],
  });

  it('downloads the file of a cell with href', () => {
    render(<DataTable {...files({})} baseUrl="https://stage-api.valyx.com" />);
    expect(screen.getByRole('link', { name: 'Download ledger.csv' })).toHaveAttribute(
      'href',
      `https://stage-api.valyx.com${href}`,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('opens a previewable file in the side panel, read from the API, and closes it', async () => {
    const fetchFile = vi.fn<typeof fetch>(
      async () => new Response('Account\nCash\n', { headers: { 'Content-Type': 'text/csv' } }),
    );
    vi.stubGlobal('fetch', fetchFile);
    try {
      render(<DataTable {...files({ isPreviewable: true })} baseUrl="https://stage-api.valyx.com" />);
      expect(fetchFile).not.toHaveBeenCalled();
      const open = screen.getByRole('button', { name: 'Preview ledger.csv' });
      await userEvent.click(open);
      expect(screen.getByRole('region', { name: 'ledger.csv' })).toBeInTheDocument();
      await waitFor(() => expect(screen.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('Cash'));
      expect(fetchFile).toHaveBeenCalledWith(
        `https://stage-api.valyx.com${href}`,
        expect.objectContaining({ credentials: 'include' }),
      );
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.queryByRole('region', { name: 'ledger.csv' })).toBeNull();
      expect(open).toHaveFocus();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each(['javascript:alert(1)', 'https://evil.test/aiWorkflow/documents/file?documentRef=x', '//evil.test/a.csv'])(
    'reports the link %s as invalid props and renders nothing',
    (link) => {
      const onError = vi.fn();
      const { container } = render(<DataTable {...files({ href: link })} onError={onError} />);
      expect(container).toBeEmptyDOMElement();
      expect(onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'DataTable', kind: 'props' }));
    },
  );
});
