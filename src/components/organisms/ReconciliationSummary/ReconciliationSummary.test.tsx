import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ReconciliationSummary } from './ReconciliationSummary';

const ledgers = [
  {
    value: 'yours',
    label: 'Your ledger',
    lines: [{ value: 'invoice', label: 'Invoice', count: '3 rows', amount: '₹5' }],
  },
  {
    value: 'customer',
    label: 'Customer’s ledger',
    lines: [{ value: 'invoice', label: 'Invoice', count: '4 rows', amount: '₹6' }],
  },
];

describe('ReconciliationSummary', () => {
  it('prefixes the opened line with its ledger', async () => {
    const onChange = vi.fn();
    render(<ReconciliationSummary fieldName="s" ledgers={ledgers} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Invoice, 4 rows' }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ fieldName: 's', component: 'ReconciliationSummary', value: 'customer:invoice' }),
    );
  });

  it('reports an invalid differences table through onError', () => {
    const onError = vi.fn();
    render(
      <ReconciliationSummary
        fieldName="s"
        ledgers={ledgers}
        // @ts-expect-error a column needs a key
        differences={{ columns: [{ label: 'Category' }], rows: [] }}
        onError={onError}
      />,
    );
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'props', path: '/differences/columns/0/key' }),
    );
  });

  it('shows the closing box only when its label and amount are both set', () => {
    const { rerender } = render(
      <ReconciliationSummary fieldName="s" ledgers={ledgers} differenceLabel="Closing difference" />,
    );
    expect(screen.queryByText('Closing difference')).not.toBeInTheDocument();
    rerender(
      <ReconciliationSummary fieldName="s" ledgers={ledgers} differenceLabel="Closing difference" difference="₹1" />,
    );
    expect(screen.getByText('Closing difference')).toBeInTheDocument();
  });
});
