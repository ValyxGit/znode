import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Kbd } from './Kbd';

const meta = {
  component: Kbd,
  args: { label: 'Enter', onError: fn() },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Enter').tagName).toBe('KBD');
  },
};

/** `label` must not be empty. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { label: '' },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Kbd', kind: 'props', path: '/label' }),
    );
  },
};
