import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { SummaryCards } from './SummaryCards';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: SummaryCards,
  args: {
    fieldName: 'ledgerReview',
    cards: [
      {
        value: 'yours',
        label: 'Fynd (your ledger)',
        description: 'Seller Ledger.xlsx',
        lines: [
          { label: 'Rows', value: '1,817' },
          { label: 'Duration', value: '01 Apr 2026 – 30 Sept 2026' },
          { label: 'Opening balance', value: '₹1,35,61,309.56' },
          { label: 'Closing balance', value: '₹4,75,74,345.55' },
        ],
        actionLabel: 'Review your ledger',
      },
      {
        value: 'customer',
        label: 'Adidas India Marketing Pvt Ltd',
        description: 'Buyer Ledger.xlsx',
        lines: [
          { label: 'Rows', value: '2,145' },
          { label: 'Duration', value: '24 Feb 2026 – 28 Sept 2026' },
          { label: 'Opening balance', value: '₹1,19,79,580.75' },
          { label: 'Closing balance', value: '₹3,67,98,461.28' },
        ],
        actionLabel: 'Review customer’s ledger',
      },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof SummaryCards>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma "Ledger review / Editable". The "Ledger review" heading and the footer buttons belong to the host's card. */
export const Default: Story = {
  parameters: figma('17336-11245'),
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('region', { name: 'Fynd (your ledger)' })).toHaveTextContent('₹4,75,74,345.55');
    await userEvent.click(canvas.getByRole('button', { name: 'Review customer’s ledger' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'ledgerReview',
      component: 'SummaryCards',
      value: 'customer',
      trigger: 'commit',
      valid: true,
    });
  },
};

/** The customer's reading was opened last. */
export const WithValue: Story = {
  args: { value: 'customer' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Review your ledger' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'yours' }));
  },
};

/** With its own heading, as in Figma "Ledger review / Confirmed" when the host shows no card header. */
export const WithLabel: Story = {
  parameters: figma('17336-11301'),
  args: { label: 'Confirmed ledger readings', description: '01 Aug 2026 – 31 Aug 2026' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Confirmed ledger readings' })).toBeInTheDocument();
  },
};

export const Required: Story = {
  args: { label: 'Open a ledger to check its reading', required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('*')).toBeInTheDocument();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Review your ledger' });
    await expect(button).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Review customer’s ledger' })).toBeDisabled();
  },
};

/** Figma "Ledger review / Confirmed": the answer is locked, but each reading can still be opened. */
export const ReadOnly: Story = {
  parameters: figma('17336-11301'),
  args: {
    readOnly: true,
    cards: [
      {
        value: 'yours',
        label: 'Fynd (your ledger)',
        description: 'Seller Ledger.xlsx',
        lines: [
          { label: 'Rows', value: '318' },
          { label: 'Opening balance', value: '₹5,11,97,919.28' },
          { label: 'Closing balance', value: '₹4,78,99,106.90' },
        ],
        actionLabel: 'View your ledger',
      },
      {
        value: 'customer',
        label: 'Adidas India Marketing Pvt Ltd',
        description: 'Buyer Ledger.xlsx',
        lines: [
          { label: 'Rows', value: '466' },
          { label: 'Opening balance', value: '₹4,95,60,566.44' },
          { label: 'Closing balance', value: '₹4,28,07,095.51' },
        ],
        actionLabel: 'View customer’s ledger',
      },
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'View your ledger' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'yours' }));
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  // Each card needs at least one line.
  args: { label: 'Ledger review', cards: [{ value: 'yours', label: 'Fynd', lines: [] }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/cards/0/lines' }));
  },
};
