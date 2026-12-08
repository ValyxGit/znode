import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { StoryCardDecorator } from '@/storybook/StoryCardDecorator';

import { StructuredForm } from './StructuredForm';

const meta = {
  title: 'Chat session/Organisms/StructuredForm',
  component: StructuredForm,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Pattern **structuredEdit**. Email-style draft with recipients and terminal `onAnswer`.',
      },
    },
  },
} satisfies Meta<typeof StructuredForm>;

export default meta;
type Story = StoryObj<typeof StructuredForm>;

export const Default: Story = {
  render: function Render() {
    const [draft, setDraft] = useState({
      contactId: 'c1',
      subject: 'Payment reminder',
      message: 'Following up on the invoice.',
    });
    return (
      <div className="mx-auto max-w-lg p-6">
        <StructuredForm
          title="Payment follow-up"
          draft={draft}
          recipients={[{ id: 'c1', label: 'Priya Nair' }]}
          onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
          onAnswer={fn()}
        />
      </div>
    );
  },
};

export const EditAndSendInCard: Story = {
  name: 'Edit and send in card',
  render: function Render() {
    const [draft, setDraft] = useState({
      contactId: 'c1',
      subject: 'Payment reminder',
      message: 'Following up on the invoice.',
    });
    return (
      <StoryCardDecorator header={{ title: 'Review email' }} submitLabel="Send">
        <StructuredForm
          title="Payment follow-up"
          draft={draft}
          recipients={[{ id: 'c1', label: 'Priya Nair' }]}
          onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
          onAnswer={fn()}
        />
      </StoryCardDecorator>
    );
  },
};
