import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { ConnectionForm } from '@/chat-session/organisms/ConnectionForm';
import { FileSourcePicker } from '@/chat-session/organisms/FileSourcePicker';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const meta = {
  title: 'Chat session/Molecules/File and portal',
  id: 'molecules-chat-session-molecules-file-and-portal',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **fileAndSource**. LLM may emit **`ConnectionForm`** (portal credentials + upload) or **`FileSourcePicker`** (file slots). Host wires `savedAccounts` and handlers.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const PortalConnect: Story = {
  name: 'Portal connect',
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

export const FileUploadSlots: Story = {
  name: 'File upload slots',
  render: () => (
    <StoryCardDecorator header={{ title: 'Upload files' }}>
      <FileSourcePicker
        title="Upload statement"
        slots={[{ id: 'stmt', label: 'Bank statement CSV' }]}
        activeSlotId="stmt"
        onSelectFiles={fn()}
        onAnswer={fn()}
      />
    </StoryCardDecorator>
  ),
};
