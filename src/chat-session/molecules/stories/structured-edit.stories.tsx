import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { EmailDraftCard } from '@/chat-session/molecules/EmailDraftCard';

const meta = {
  title: 'Chat session/Molecules/Structured edit',
  id: 'molecules-chat-session-molecules-structured-edit',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Internal **`EmailDraftCard`** molecule. LLM emits **`EmailDraftBlock`** — see **Organisms / EmailDraftBlock**.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const EmailDraftCardOnly: Story = {
  name: 'Building block: draft card',
  render: function Render() {
    const [draft, setDraft] = useState({
      contactId: 'c1',
      subject: 'Reminder',
      message: 'Hello',
    });
    return (
      <div className="max-w-lg">
        <EmailDraftCard
          draft={draft}
          recipients={[{ id: 'c1', label: 'Priya Nair' }]}
          coveredItems={null}
          onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
          onSend={fn()}
        />
      </div>
    );
  },
};
