import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Label } from './Label';

const meta = {
  component: Label,
  args: { label: 'Bank details', description: 'Used only to match incoming payments.', onError: fn() },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Bank details')).toBeVisible();
  },
};

/** `label` must not be empty. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { label: '' },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Label', kind: 'props', path: '/label' }),
    );
  },
};
