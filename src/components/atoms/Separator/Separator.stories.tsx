import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Separator } from './Separator';

const meta = {
  component: Separator,
  args: { onError: fn() },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-orientation="horizontal"]')).not.toBeNull();
  },
};

export const Vertical: Story = { args: { orientation: 'vertical' } };

/** `orientation` is horizontal or vertical. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { orientation: 'diagonal' as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Separator', kind: 'props', path: '/orientation' }),
    );
  },
};
