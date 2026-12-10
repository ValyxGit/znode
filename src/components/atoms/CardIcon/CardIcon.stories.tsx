import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { CardIcon } from './CardIcon';

const meta = {
  component: CardIcon,
  args: { icon: 'mail', onError: fn() },
} satisfies Meta<typeof CardIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: 'Email' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Email' })).toBeVisible();
  },
};

export const Decorative: Story = { args: { icon: 'calendar' } };

/** `icon` must be one of the named card icons. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { icon: 'rocket' as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'CardIcon', kind: 'props', path: '/icon' }),
    );
  },
};
