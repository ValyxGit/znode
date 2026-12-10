import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { StatusBadge } from './StatusBadge';

const meta = {
  component: StatusBadge,
  args: { label: 'Below target', onError: fn() },
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=17021-625' },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Below target')).toBeVisible();
  },
};

export const Success: Story = { args: { label: 'Matched', tone: 'success' } };
export const Warning: Story = { args: { label: 'Partly matched', tone: 'warning' } };
export const Danger: Story = { args: { label: 'Failed', tone: 'danger' } };
export const Brand: Story = { args: { label: 'New', tone: 'brand' } };

/** `tone` is one of five names. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { tone: 'green' as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'StatusBadge', kind: 'props', path: '/tone' }),
    );
  },
};
