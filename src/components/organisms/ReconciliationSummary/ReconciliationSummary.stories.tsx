import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ReconciliationSummary } from './ReconciliationSummary';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: ReconciliationSummary,
  parameters: figma('17336-11553'),
  args: {
    fieldName: 'summary',
    label: 'Reconciliation summary',
    description: 'Adidas India Marketing Pvt Ltd · 01 Aug 2026 – 31 Aug 2026',
    ledgers: [
      {
        value: 'yours',
        label: 'Your ledger',
        lines: [
          { value: 'opening', label: 'Opening balance', amount: '₹5,11,97,919.28' },
          { value: 'invoice', label: 'Invoice', count: '137 rows', amount: '₹2,96,98,037.00' },
          { value: 'payment', label: 'Payment', count: '17 rows', amount: '−₹3,23,20,205.10' },
          { value: 'journal', label: 'Journal entry', count: '158 rows', amount: '−₹5,27,144.31' },
          { value: 'credit-note', label: 'Credit note', count: '6 rows', amount: '−₹1,49,499.97' },
        ],
        totalLabel: 'Closing balance',
        total: '₹4,78,99,106.90',
      },
      {
        value: 'customer',
        label: 'Customer’s ledger',
        lines: [
          { value: 'opening', label: 'Opening balance', amount: '₹4,95,60,566.44' },
          { value: 'credit-note', label: 'Credit note', count: '226 rows', amount: '₹0.00' },
          { value: 'invoice', label: 'Invoice', count: '115 rows', amount: '₹2,57,14,394.21' },
          { value: 'payment', label: 'Payment', count: '121 rows', amount: '−₹3,23,20,205.10' },
          { value: 'other', label: 'Other', count: '4 rows', amount: '−₹1,47,660.04' },
        ],
        totalLabel: 'Closing balance',
        total: '₹4,28,07,095.51',
      },
    ],
    differences: {
      label: 'Balance differences',
      description: 'Net difference is your ledger amount minus the customer’s ledger amount.',
      columns: [
        { key: 'category', label: 'Difference category' },
        { key: 'groups', label: 'Groups', kind: 'number' },
        { key: 'yours', label: 'Your ledger', kind: 'number' },
        { key: 'customer', label: 'Customer’s ledger', kind: 'number' },
        { key: 'net', label: 'Net difference', kind: 'number', emphasis: true },
        { key: 'reviewer', label: 'Reviewer' },
      ],
      rows: [
        {
          value: 'missing-customer',
          cells: {
            category: 'Document missing from customer’s ledger',
            groups: '318',
            yours: '−₹32,98,812.38',
            customer: '₹0.00',
            net: '−₹32,98,812.38',
            reviewer: 'Customer',
          },
        },
        {
          value: 'missing-yours',
          cells: {
            category: 'Document missing from your ledger',
            groups: '466',
            yours: '₹0.00',
            customer: '−₹67,53,470.93',
            net: '₹67,53,470.93',
            reviewer: 'Your team',
          },
        },
        {
          value: 'opening',
          cells: {
            category: 'Opening balance difference',
            groups: '—',
            yours: '₹5,11,97,919.28',
            customer: '₹4,95,60,566.44',
            net: '₹16,37,352.84',
            reviewer: 'Both teams',
          },
        },
      ],
    },
    differenceLabel: 'Closing balance difference',
    difference: '₹50,92,011.39',
    downloadUrl: 'data:text/csv;charset=utf-8,Category%2CNet%0AOpening%2C16%2C37%2C352.84',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof ReconciliationSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma "Ledger reconciliation / Summary". Pressing a row count sends the ledger and the line. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: 'Download report' })).toHaveAttribute('download');
    await expect(canvas.getByRole('table')).toHaveTextContent('Opening balance difference');
    await userEvent.click(canvas.getByRole('button', { name: 'Payment, 121 rows' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'summary',
      component: 'ReconciliationSummary',
      value: 'customer:payment',
      trigger: 'commit',
      valid: true,
    });
  },
};

/** The invoice rows of your ledger were opened last. */
export const WithValue: Story = {
  args: { value: 'yours:invoice' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Journal entry, 158 rows' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'yours:journal' }));
  },
};

/** Without the host's report: no download button, no table. */
export const BalancesOnly: Story = {
  args: { downloadUrl: undefined, differences: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('table')).not.toBeInTheDocument();
    await expect(canvas.getByText('Closing balance difference')).toBeInTheDocument();
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('*')).toBeInTheDocument();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: 'Download report' })).not.toBeInTheDocument();
    for (const button of canvas.getAllByRole('button')) await expect(button).toBeDisabled();
  },
};

/** Read-only, the rows behind a line can still be opened. */
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Invoice, 137 rows' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'yours:invoice' }));
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  // A summary compares at most two ledgers.
  args: { ledgers: [...meta.args.ledgers, { ...meta.args.ledgers[0], value: 'third' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/ledgers' }));
  },
};
