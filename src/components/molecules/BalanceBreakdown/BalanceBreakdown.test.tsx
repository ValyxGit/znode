import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
    expect(screen.getByText('3 rows')).toBeInTheDocument();
    expect(screen.queryAllByText(/rows/)).toHaveLength(1);
    expect(screen.queryByText('Closing')).not.toBeInTheDocument();
    rerender(<BalanceBreakdown fieldName="b" label="Your ledger" lines={lines} totalLabel="Closing" total="₹15.00" />);
    expect(screen.getByText('Closing')).toBeInTheDocument();
  });

  it('shows the count as plain text, with the line’s value on hover', () => {
    render(<BalanceBreakdown fieldName="b" label="Your ledger" lines={lines} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('3 rows')).toHaveAttribute('title', 'invoice');
  });
});
