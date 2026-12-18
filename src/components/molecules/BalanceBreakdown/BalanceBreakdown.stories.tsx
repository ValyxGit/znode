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
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Your ledger' })).toHaveTextContent('₹4,78,99,106.90');
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    await expect(canvas.getByText('17 rows')).toHaveAttribute('title', 'payment');
  },
};

/** A stored value changes nothing on screen while the counts are plain text. */
export const WithValue: Story = {
  args: { value: 'invoice' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('137 rows')).toBeInTheDocument();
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
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
};

/** A confirmed card looks the same: the counts are plain text either way. */
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('137 rows')).toBeInTheDocument();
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
