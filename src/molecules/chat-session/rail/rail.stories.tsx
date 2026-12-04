import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChatRailEntry } from './ChatRailEntry';

const meta = {
  title: 'Molecules/Chat session/Parts/Rail',
  component: ChatRailEntry,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ChatRailEntry>;

export default meta;
type Story = StoryObj<typeof ChatRailEntry>;

export const HistoryRow: Story = {
  name: 'History row',
  args: {
    id: 'tds',
    title: 'Q3 TDS reconciliation — Acme, Globex, Initech',
    displayTitle: 'Q3 TDS reconciliation',
    active: true,
    onOpen: () => undefined,
  },
  render: (args) => (
    <ul className="w-60 rounded-card border border-border bg-muted/25 p-2">
      <ChatRailEntry {...args} />
    </ul>
  ),
};

export const AttentionRow: Story = {
  name: 'Needs attention row',
  args: {
    id: 'guided-1',
    title: 'Q3 TDS reconciliation',
    reason: 'Waiting for statement upload',
    status: 'Needs attention',
    onOpen: () => undefined,
  },
  render: (args) => (
    <ul className="w-60 rounded-card border border-border bg-muted/25 p-2">
      <ChatRailEntry {...args} />
    </ul>
  ),
};
