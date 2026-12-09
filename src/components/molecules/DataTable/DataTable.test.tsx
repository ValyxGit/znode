import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable } from './DataTable';
import { DataTableBase, cellText } from './DataTableBase';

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

  it('flattens a cell for search', () => {
    expect(cellText({ text: 'Acme', description: 'C-1' })).toBe('Acme C-1');
    expect(cellText(undefined)).toBe('');
  });
});

describe('DataTableBase', () => {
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
});
