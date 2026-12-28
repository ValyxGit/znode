import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTableBase, cellText } from './DataTableBase';
import { cellFile } from './tableFile';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'amount', label: 'Amount', kind: 'number' as const },
];
const rows = [
  { value: 'a', cells: { name: { text: 'Acme', description: 'C-1' }, amount: '10' } },
  { value: 'b', cells: { name: 'Globex', amount: '20' } },
];

const href = '/aiWorkflow/documents/file?documentRef=aiwfdoc_3f9c';

describe('DataTableBase', () => {
  it('flattens a cell for search', () => {
    expect(cellText({ text: 'Acme', description: 'C-1' })).toBe('Acme C-1');
    expect(cellText(undefined)).toBe('');
  });

  it('activates a row from its first cell', async () => {
    const onRowActivate = vi.fn();
    render(
      <DataTableBase
        columns={columns}
        rows={rows}
        onRowActivate={onRowActivate}
        rowActionLabel={(row) => `Open ${row.value}`}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open b' }));
    expect(onRowActivate).toHaveBeenCalledWith(rows[1]);
  });

  it('selects rows and shows a mixed select-all', async () => {
    const onToggle = vi.fn();
    const onToggleAll = vi.fn();
    render(
      <DataTableBase
        columns={columns}
        rows={rows}
        selection={{
          selected: new Set(['a']),
          onToggle,
          onToggleAll,
          rowLabel: (row) => `Select ${row.value}`,
          allLabel: 'Select all',
        }}
      />,
    );
    const all = screen.getByRole('checkbox', { name: 'Select all' }) as HTMLInputElement;
    expect(all.indeterminate).toBe(true);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select b' }));
    expect(onToggle).toHaveBeenCalledWith('b', true);
    await userEvent.click(all);
    expect(onToggleAll).toHaveBeenCalledWith(true);
    expect(within(screen.getByRole('table')).getAllByRole('checkbox')).toHaveLength(3);
  });

  it('keeps a file link apart from the row’s own button', async () => {
    const onRowActivate = vi.fn();
    const onPreviewFile = vi.fn();
    const file = { value: 'f', cells: { name: { text: 'a.csv', href, isPreviewable: true }, amount: '1' } };
    render(
      <DataTableBase
        columns={columns}
        rows={[file]}
        onRowActivate={onRowActivate}
        rowActionLabel={(row) => `Open ${row.value}`}
        onPreviewFile={onPreviewFile}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Preview a.csv' }));
    expect(onPreviewFile).toHaveBeenCalledWith(expect.objectContaining({ name: 'a.csv', url: href, format: 'csv' }));
    expect(onRowActivate).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Open f' }));
    expect(onRowActivate).toHaveBeenCalledTimes(1);
  });

  it('links a badge to its file', () => {
    render(
      <DataTableBase
        columns={[{ key: 'report', label: 'Report', kind: 'badge' }]}
        rows={[{ value: 'r', cells: { report: { text: 'Ready', tone: 'success', href } } }]}
      />,
    );
    expect(screen.getByRole('link', { name: 'Download Ready' })).toHaveAttribute('href', href);
  });
});

describe('cellFile', () => {
  const route = '/aiWorkflow/documents/file?documentRef=';
  const preview = (text: string, reference: string, isPreviewable?: boolean) =>
    cellFile({ text, href: `${route}${encodeURIComponent(reference)}`, isPreviewable });

  it('is null for a cell without a link', () => {
    expect(cellFile('Acme')).toBeNull();
    expect(cellFile({ text: 'a.csv', isPreviewable: true })).toBeNull();
  });

  it.each([
    ['the text', 'Ledger.XLSX', 'aiwfdoc_1', 'xlsx'],
    ['the reference', 'View ledger', 'ai-workflow/acme/recon.xls', 'xls'],
  ])('takes the type from %s', (_from, text, reference, format) => {
    expect(preview(text, reference, true)).toMatchObject({ format, preview: true });
  });

  it('trusts isPreviewable when nothing names the type', () => {
    expect(preview('View ledger', 'aiwfdoc_1', true)).toMatchObject({ preview: true });
    expect(preview('View ledger', 'aiwfdoc_1', true)).not.toHaveProperty('format');
  });

  it('downloads other files, and any file that is not previewable', () => {
    expect(preview('statement.pdf', 'aiwfdoc_1', true)).toMatchObject({ preview: false });
    expect(preview('View statement', 'runs/statement.pdf', true)).toMatchObject({ preview: false });
    expect(preview('ledger.xlsx', 'aiwfdoc_1')).toMatchObject({ preview: false });
  });
});
