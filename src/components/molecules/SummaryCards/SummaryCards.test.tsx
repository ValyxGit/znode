import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SummaryCards } from './SummaryCards';

const cards = [
  { value: 'yours', label: 'Your ledger', lines: [{ label: 'Rows', value: '318' }], actionLabel: 'View your ledger' },
  { value: 'customer', label: 'Customer', description: 'Buyer.xlsx', lines: [{ label: 'Rows', value: '466' }] },
];

describe('SummaryCards', () => {
  it('renders each card as a labelled region with its lines', () => {
    render(<SummaryCards fieldName="r" cards={cards} />);
    expect(screen.getByRole('region', { name: 'Customer' })).toHaveTextContent('Buyer.xlsx');
    expect(screen.getByRole('region', { name: 'Customer' })).toHaveTextContent('466');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('sends the pressed card’s value, also when read-only', async () => {
    const onChange = vi.fn();
    render(<SummaryCards fieldName="r" cards={cards} readOnly onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'View your ledger' }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ fieldName: 'r', value: 'yours', trigger: 'commit' }),
    );
  });

  it('reports a card without lines through onError', () => {
    const onError = vi.fn();
    render(<SummaryCards fieldName="r" cards={[{ value: 'a', label: 'A', lines: [] }]} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/cards/0/lines' }));
  });
});
