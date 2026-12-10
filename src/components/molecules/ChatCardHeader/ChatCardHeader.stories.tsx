import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ChatCardHeader } from './ChatCardHeader';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: ChatCardHeader,
  args: {
    label: 'Reconciliation summary',
    description: 'Adidas India Marketing Pvt Ltd · 01 Aug 2026 – 31 Aug 2026',
    onError: fn(),
  },
} satisfies Meta<typeof ChatCardHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma "Chat card / Header": the title and subtitle over an edge-to-edge divider. */
export const Default: Story = {
  parameters: figma('17335-11236'),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Reconciliation summary' })).toBeVisible();
  },
};

/** Figma "Title only". */
export const TitleOnly: Story = {
  parameters: figma('17335-11242'),
  args: { label: 'Ledger review', description: undefined },
};

export const WithIcon: Story = {
  args: {
    label: 'Send payment reminders',
    description: '3 customers have invoices more than 30 days overdue.',
    icon: 'mail',
  },
};

/** `icon` must be one of the named card icons. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { icon: 'rocket' as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'ChatCardHeader', kind: 'props', path: '/icon' }),
    );
  },
};
