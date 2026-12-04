import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { EmailDraftCard, type EmailDraftFields } from './EmailDraftCard';

const recipients = [
  { id: 'c1', label: 'Raj Mehta · Billing · raj@acme.example' },
  { id: 'c2', label: 'Priya Shah · AP · ap@globex.example' },
];

const meta = {
  title: 'Molecules/Chat session/Parts/Drafts',
  component: EmailDraftCard,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof EmailDraftCard>;

export default meta;
type Story = StoryObj;

export const EmailDraft: Story = {
  name: 'Email draft card',
  render: function Render() {
    const [draft, setDraft] = useState<EmailDraftFields>({
      contactId: 'c1',
      subject: 'Overdue invoices — follow-up',
      message: 'Hi — sharing the outstanding invoices for your review.',
    });
    return (
      <EmailDraftCard
        draft={draft}
        recipients={recipients}
        onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
        onSend={() => undefined}
        coveredItems={
          <ul className="flex flex-wrap gap-2">
            <li className="rounded-chip border border-border px-2 py-1 text-p-xs">INV-1042</li>
            <li className="rounded-chip border border-border px-2 py-1 text-p-xs">INV-1048</li>
          </ul>
        }
      />
    );
  },
};
