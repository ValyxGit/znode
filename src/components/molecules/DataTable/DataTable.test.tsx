import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable } from './DataTable';
import { DataTableBase, MIN_COLUMN_WIDTH, cellText } from './DataTableBase';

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
