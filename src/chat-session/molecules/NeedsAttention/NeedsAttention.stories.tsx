import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AgentNeedsAttention } from './NeedsAttention';

const meta = {
  title: 'Chat session/Molecules/NeedsAttention',
  component: AgentNeedsAttention,
  tags: ['autodocs'],
} satisfies Meta<typeof AgentNeedsAttention>;

export default meta;
type Story = StoryObj<typeof AgentNeedsAttention>;

export const Default: Story = {
  args: {
    items: [{ id: '1', kind: 'finance', title: 'Finance review', reason: 'Variance exceeds threshold' }],
    onOpen: fn(),
    onViewAll: fn(),
  },
};
