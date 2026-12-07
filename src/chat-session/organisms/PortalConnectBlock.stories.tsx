import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { PortalConnectBlock } from '@/chat-session/organisms/blocks';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const meta = {
  title: 'Chat session/Organisms/PortalConnectBlock',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pattern **fileAndSource**. LLM sets `period`; host hydrates `savedAccounts` and connect handlers.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SavedAccounts: Story = {
  name: 'Portal connect',
  render: () => (
    <StoryCardDecorator header={{ title: 'Income Tax Portal' }}>
      <PortalConnectBlock
        period="Q3 FY26"
        savedAccounts={[{ id: 'a1', label: 'CA desk', username: 'demo@example.com', password: 'secret' }]}
        onConnect={fn()}
        onUpload={fn()}
      />
    </StoryCardDecorator>
  ),
};
