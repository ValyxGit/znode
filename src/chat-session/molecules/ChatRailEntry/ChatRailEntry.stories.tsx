import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ChatRailEntry } from './ChatRailEntry';

const meta = {
  title: 'Chat session/Molecules/ChatRailEntry',
  component: ChatRailEntry,
  tags: ['autodocs'],
} satisfies Meta<typeof ChatRailEntry>;

export default meta;
type Story = StoryObj<typeof ChatRailEntry>;

export const Default: Story = {
  render: () => (
    <ul className="mx-auto max-w-sm space-y-1">
      <ChatRailEntry id="1" title="Finance review" active status="In progress" onOpen={fn()} />
      <ChatRailEntry id="2" title="Collections follow-up" onOpen={fn()} />
    </ul>
  ),
};
