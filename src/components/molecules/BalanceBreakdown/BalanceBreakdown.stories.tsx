import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { BalanceBreakdown } from './BalanceBreakdown';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: BalanceBreakdown,
  parameters: figma('17336-11567'),
  args: {
    fieldName: 'yourLedger',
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
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof BalanceBreakdown>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma "Ledger reconciliation / Summary", the "Your ledger" card. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('region', { name: 'Your ledger' })).toHaveTextContent('₹4,78,99,106.90');
    await userEvent.click(canvas.getByRole('button', { name: 'Payment, 17 rows' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'yourLedger',
      component: 'BalanceBreakdown',
      value: 'payment',
      trigger: 'commit',
      valid: true,
    });
  },
};

/** The invoice rows were opened last. */
export const WithValue: Story = {
  args: { value: 'invoice' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Credit note, 6 rows' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'credit-note' }));
  },
};

export const WithDescription: Story = {
  args: { label: 'Customer’s ledger', description: 'Buyer Ledger.xlsx' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Customer’s ledger' })).toHaveAccessibleDescription(
      'Buyer Ledger.xlsx',
    );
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
    for (const button of canvas.getAllByRole('button')) await expect(button).toBeDisabled();
  },
};

/** A confirmed card: the answer is locked, but the rows behind a line can still be opened. */
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Invoice, 137 rows' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'invoice' }));
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  // Every line needs an amount.
  // @ts-expect-error `amount` is required
  args: { lines: [{ value: 'opening', label: 'Opening balance' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'props', path: '/lines/0/amount' }),
    );
  },
};
