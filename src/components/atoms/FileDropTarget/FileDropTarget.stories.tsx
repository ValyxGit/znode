import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { FileDropTarget } from './FileDropTarget';

const meta = {
  component: FileDropTarget,
  args: { label: 'Drop the bank statement here', description: 'PDF or CSV, up to 10 MB', onError: fn() },
} satisfies Meta<typeof FileDropTarget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Drop the bank statement here')).toBeVisible();
  },
};

/** `label` must not be empty. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { label: '' },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileDropTarget', kind: 'props', path: '/label' }),
    );
  },
};
