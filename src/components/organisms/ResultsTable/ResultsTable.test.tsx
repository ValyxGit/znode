import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ResultsTable, matchesSearch } from './ResultsTable';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'status', label: 'Status' },
];
const rows = [
  { value: 'a', cells: { name: { text: 'Acme Traders', description: 'C-001' }, status: 'Open' } },
  { value: 'b', cells: { name: 'Globex', status: 'Closed' } },
];

describe('ResultsTable', () => {
  it('matches every word anywhere in the row', () => {
    expect(matchesSearch(rows[0]!, 'acme c-001')).toBe(true);
    expect(matchesSearch(rows[0]!, 'acme closed')).toBe(false);
    expect(matchesSearch(rows[1]!, '  ')).toBe(true);
  });

  it('starts from the given search and filters', () => {
    render(
      <ResultsTable
        fieldName="r"
        columns={columns}
        rows={rows}
        filters={[{ column: 'status' }]}
        value={{ search: '', filters: { status: ['Closed'] } }}
      />,
    );
    expect(screen.queryByText('Acme Traders')).toBeNull();
    expect(screen.getByText('Globex')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filter Status: Closed' })).toBeInTheDocument();
  });

  it('tells screen readers how many rows match', async () => {
    const onChange = vi.fn();
    render(<ResultsTable fieldName="r" columns={columns} rows={rows} onChange={onChange} />);
    await userEvent.type(screen.getByRole('searchbox'), 'glo');
    expect(screen.getByRole('status')).toHaveTextContent('1 of 2 rows');
  });
});
