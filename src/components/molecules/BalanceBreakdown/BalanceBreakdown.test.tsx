import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BalanceBreakdown } from './BalanceBreakdown';

const lines = [
  { value: 'opening', label: 'Opening balance', amount: '₹10.00' },
  { value: 'invoice', label: 'Invoice', count: '3 rows', amount: '₹5.00' },
];

describe('BalanceBreakdown', () => {
  it('shows a count only where one is given, and the closing line only with both its parts', () => {
    const { rerender } = render(
      <BalanceBreakdown fieldName="b" label="Your ledger" lines={lines} totalLabel="Closing" />,
    );
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText('Closing')).not.toBeInTheDocument();
    rerender(<BalanceBreakdown fieldName="b" label="Your ledger" lines={lines} totalLabel="Closing" total="₹15.00" />);
    expect(screen.getByText('Closing')).toBeInTheDocument();
  });

  it('sends the line’s value when its count is pressed', async () => {
    const onChange = vi.fn();
    render(<BalanceBreakdown fieldName="b" label="Your ledger" lines={lines} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Invoice, 3 rows' }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ fieldName: 'b', value: 'invoice', trigger: 'commit' }),
    );
  });

  it('does not send anything when disabled', async () => {
    const onChange = vi.fn();
    render(<BalanceBreakdown fieldName="b" label="Your ledger" lines={lines} disabled onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Invoice, 3 rows' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
