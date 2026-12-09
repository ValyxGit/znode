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

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Customer')).toBeVisible();
    await expect(canvas.getByText('Acme Traders Pvt Ltd')).toBeVisible();
  },
};

/** At least one item is needed. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { items: [] },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'ActivityDetails', kind: 'props', path: '/items' }),
    );
  },
};
