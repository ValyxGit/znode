import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Skeleton } from './Skeleton';

const meta = {
  component: Skeleton,
  args: { onError: fn() },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: 'Loading…' })).toBeInTheDocument();
  },
};

export const OneLine: Story = { args: { lines: 1, label: 'Loading invoices' } };

/** `lines` is 1–10. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { lines: 0 },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Skeleton', kind: 'props', path: '/lines' }),
    );
  },
};
