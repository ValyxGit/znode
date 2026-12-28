import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ActivityDetails } from './ActivityDetails';

const meta = {
  component: ActivityDetails,
  args: {
    label: 'Reminder to send',
    items: [
      { label: 'Customer', value: 'Acme Traders Pvt Ltd' },
      { label: 'Invoices', value: '3 overdue · ₹4,82,000' },
      { label: 'Send on', value: '12 Jan 2026, 10:00' },
    ],
    onError: fn(),
  },
} satisfies Meta<typeof ActivityDetails>;

export default meta;
type Story = StoryObj<typeof meta>;

const longItems = [
  { label: 'Customer', value: 'Acme Traders Pvt Ltd' },
  { label: 'Outstanding balance after adjustments', value: '₹4,82,000' },
  { label: 'Contact', value: 'accounts.payable@acme-traders.example' },
  { label: 'Send on', value: '12 Jan 2026, 10:00' },
];

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Customer')).toBeVisible();
    await expect(canvas.getByText('Acme Traders Pvt Ltd')).toBeVisible();
  },
};

/** One bordered row per item, e.g. who an email goes to before it is sent (Figma "Send confirmation"). */
export const Bordered: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=17255-12312' },
  },
  args: {
    label: undefined,
    appearance: 'bordered',
    items: [
      { label: 'Juniper Studio', value: 'hello@juniper.example' },
      { label: 'Cedar Workspace', value: 'hello@cedar.example' },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('definition')).toHaveLength(2);
    await expect(canvas.getByText('hello@juniper.example')).toBeVisible();
  },
};

/** A 320px screen: a long label wraps, and the values keep at least half of the width. */
export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1' } },
  args: { items: longItems },
  play: async ({ canvas, canvasElement }) => {
    const list = canvasElement.querySelector('dl')!.getBoundingClientRect();
    for (const value of canvas.getAllByRole('definition'))
      await expect(value.getBoundingClientRect().width).toBeGreaterThan(list.width * 0.45);
  },
};

/** A 320px screen: a value that doesn't fit beside its label goes under it, and an amount stays in one piece. */
export const NarrowScreenBordered: Story = {
  globals: { viewport: { value: 'mobile1' } },
  args: { label: undefined, appearance: 'bordered', items: longItems },
  play: async ({ canvas }) => {
    const label = canvas.getByText('Outstanding balance after adjustments').getBoundingClientRect();
    const amount = canvas.getByText('₹4,82,000').getBoundingClientRect();
    await expect(amount.top).toBeGreaterThanOrEqual(label.bottom);
    await expect(amount.height).toBeLessThan(24);
  },
};

/** At least one item is needed. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { items: [] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'ActivityDetails', kind: 'props', path: '/items' }),
    );
  },
};
