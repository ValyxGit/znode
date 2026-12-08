import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';

import { AgentAssistantText } from '@/chat-session/molecules/AssistantText';
import { ChatRailEntry } from '@/chat-session/molecules/ChatRailEntry';
import { AgentChatTitle } from '@/chat-session/molecules/ChatTitle';
import { AgentUserMessage } from '@/chat-session/molecules/UserMessage';

const meta = {
  title: 'Chat session/Molecules/Transcript chrome',
  id: 'molecules-chat-session-molecules-transcript-chrome',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Non-blocking transcript molecules: titles, assistant copy, user bubbles, rail entries.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ThreadHeader: Story = {
  name: 'Title and assistant lead-in',
  render: () => (
    <div className="mx-auto max-w-xl space-y-3">
      <AgentChatTitle title="Customer outreach" onRename={fn()} />
      <AgentAssistantText text="Which customers should I include in this batch?" />
    </div>
  ),
};

export const UserTurn: Story = {
  name: 'User message',
  render: () => (
    <div className="mx-auto max-w-xl">
      <AgentUserMessage>Use last quarter for this period.</AgentUserMessage>
    </div>
  ),
};

export const RailActivity: Story = {
  name: 'Rail entry',
  render: () => (
    <div className="mx-auto max-w-sm">
      <ChatRailEntry id="scope-1" title="Scope saved" status="Just now" onOpen={fn()} />
    </div>
  ),
};
