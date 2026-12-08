import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

import { ConnectionForm } from './ConnectionForm';

const meta = {
  title: 'Chat session/Organisms/ConnectionForm',
  component: ConnectionForm,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pattern **fileAndSource**. LLM sets `period`; host hydrates `savedAccounts` and connect handlers.',
      },
    },
  },
} satisfies Meta<typeof ConnectionForm>;

export default meta;
type Story = StoryObj<typeof ConnectionForm>;

export const ConnectOrUpload: Story = {
  args: {
    period: 'Q3 FY26',
    onAnswer: fn(),
    onUpload: fn(),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-lg p-6">
        <Story />
      </div>
    ),
  ],
};

export const SavedAccounts: Story = {
  name: 'Saved accounts',
  render: () => (
    <StoryCardDecorator header={{ title: 'Connect portal' }}>
      <ConnectionForm
        period="Q3 FY26"
        savedAccounts={[{ id: 'a1', label: 'Shared desk', username: 'demo@example.com', password: 'secret' }]}
        onAnswer={fn()}
        onUpload={fn()}
      />
    </StoryCardDecorator>
  ),
};
