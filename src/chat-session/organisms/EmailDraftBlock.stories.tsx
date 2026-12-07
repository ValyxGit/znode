import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { EmailDraftBlock } from '@/chat-session/organisms/blocks';
import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

const meta = {
  title: 'Chat session/Organisms/EmailDraftBlock',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **structuredEdit**. Host hydrates `draft` and `recipients`; LLM references block id in the card.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

function EmailDraftStoryView() {
  const [draft, setDraft] = useState({
    contactId: 'c1',
    subject: 'Payment reminder — Invoice INV-1042',
    message: 'Hi team,\n\nFollowing up on the outstanding balance for Q3 reconciliation.',
  });
  const recipients = [
    { id: 'c1', label: 'Priya Nair · AP' },
    { id: 'c2', label: 'Rahul Mehta · Finance' },
  ];
  return (
    <StoryCardDecorator header={{ title: 'Collections email' }}>
      <EmailDraftBlock
        draft={draft}
        recipients={recipients}
        coveredItems={<span className="text-p-xs text-muted-foreground">INV-1042 · ₹4.2L</span>}
        onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
        onSend={fn()}
      />
    </StoryCardDecorator>
  );
}

export const EditAndSend: Story = {
  name: 'Edit draft and send',
  render: () => <EmailDraftStoryView />,
};
