import type { Meta, StoryObj } from '@storybook/react-vite';
import { AgentAssistantText } from './AssistantText';
import { AgentNeedsAttention } from './NeedsAttention';
import { AgentUserMessage } from './UserMessage';

const meta = {
  title: 'Molecules/Chat session/Parts/Messages',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const AssistantText: Story = {
  name: 'Assistant text',
  render: () => (
    <AgentAssistantText text="I'll compare Q3 TDS credits against Form 26AS for the customers you selected." />
  ),
};

export const UserMessage: Story = {
  name: 'User message',
  render: () => <AgentUserMessage>Reconcile Q3 Form 26AS for Acme and Globex.</AgentUserMessage>,
};

export const NeedsAttention: Story = {
  name: 'Needs attention',
  render: () => (
    <AgentNeedsAttention
      items={[
        {
          id: '1',
          kind: 'tds',
          title: 'TDS reconciliation',
          reason: 'Waiting for statement upload',
        },
        {
          id: '2',
          kind: 'finance',
          title: 'Finance investigation',
          reason: 'Review short credits',
        },
      ]}
      onOpen={() => undefined}
      onViewAll={() => undefined}
    />
  ),
};

export const TranscriptPair: Story = {
  name: 'Transcript pair',
  render: () => (
    <div className="mx-auto flex max-w-lg flex-col gap-4">
      <AgentUserMessage>Start TDS reconciliation for Q3.</AgentUserMessage>
      <AgentAssistantText text="Sure — pick the customers and period to scope the comparison." />
    </div>
  ),
};
