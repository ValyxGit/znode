import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { BulletList } from './BulletList';

const meta = {
  component: BulletList,
  args: {
    label: 'What I found in the ledger',
    items: [
      '3 invoices have no matching payment.',
      'Invoice INV-2041 was paid twice, on 4 June and 11 June.',
      'The closing balance differs from the bank statement by ₹12,400.',
    ],
    onError: fn(),
  },
} satisfies Meta<typeof BulletList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'What I found in the ledger' });
    await expect(list.tagName).toBe('UL');
    await expect(getComputedStyle(list).listStyleType).toBe('disc');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
};

export const Numbered: Story = {
  args: {
    label: 'Customers to call first',
    description: 'By overdue amount, highest first.',
    appearance: 'numbered',
    items: ['Acme Traders Pvt Ltd', 'Cedar Workspace', 'Juniper Studio'],
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Customers to call first' });
    await expect(list.tagName).toBe('OL');
    await expect(getComputedStyle(list).listStyleType).toBe('decimal');
    await expect(canvas.getByText('By overdue amount, highest first.')).toBeVisible();
  },
};

/** Long points wrap and stay lined up beside their number. */
export const LongItems: Story = {
  args: {
    label: 'Before you approve',
    appearance: 'numbered',
    items: Array.from(
      { length: 12 },
      (_, index) =>
        `Check ${index + 1}: the reference on the bank statement should match the invoice number in your ledger, including any prefix that the customer’s bank may have shortened.`,
    ),
  },
};

/** At least one item is needed. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { items: [] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'BulletList', kind: 'props', path: '/items' }),
    );
  },
};
