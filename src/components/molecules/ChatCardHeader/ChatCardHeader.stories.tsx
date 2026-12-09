import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ChatCardHeader } from './ChatCardHeader';

const meta = {
  component: ChatCardHeader,
  args: {
    label: 'Send payment reminders',
    description: '3 customers have invoices more than 30 days overdue.',
    icon: 'mail',
    onError: fn(),
  },
} satisfies Meta<typeof ChatCardHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Send payment reminders' })).toBeVisible();
  },
};

export const WithoutIcon: Story = { args: { icon: undefined, description: undefined } };

/** `icon` must be one of the named card icons. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { icon: 'rocket' as never },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'ChatCardHeader', kind: 'props', path: '/icon' }),
    );
  },
};
