import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AgentAssistantText } from '@/molecules/chat-session/messages/AssistantText';
import { AgentUserMessage } from '@/molecules/chat-session/messages/UserMessage';
import { AgentConversationLayout, AgentConversationComposer } from '@/molecules/layouts/AgentConversationLayout';
import { ReconciliationWorkspace } from '@/molecules/layouts/ReconciliationWorkspace';

const meta = {
  title: 'Molecules/Chat session/Layout',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Split conversation column + review pane (`ReconciliationWorkspace`).',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SplitWorkspace: Story = {
  name: 'Split workspace',
  render: function Render() {
    const [composer, setComposer] = useState('');
    const [showReview, setShowReview] = useState(true);

    return (
      <div className="h-[min(720px,100vh)] w-full bg-background">
        <ReconciliationWorkspace
          review={
            showReview
              ? {
                  title: 'Form 26AS — Q3 FY26',
                  resizable: true,
                  closeIcon: true,
                  content: (
                    <div className="space-y-2 text-p-sm text-muted-foreground">
                      <p>Source records beside the live thread.</p>
                      <ul className="list-inside list-disc">
                        <li>Section 194C · ₹1,24,000</li>
                      </ul>
                    </div>
                  ),
                }
              : undefined
          }
          onCloseReview={() => setShowReview(false)}
        >
          <div className="flex h-full min-h-0 flex-col px-4">
            <AgentConversationLayout
              contained
              title="Q3 TDS reconciliation"
              label="Agent conversation"
              composer={
                <AgentConversationComposer
                  label="Follow-up"
                  placeholder="Ask Valyx…"
                  value={composer}
                  onChange={setComposer}
                  onAsk={() => setComposer('')}
                />
              }
            >
              <AgentUserMessage>Compare ledger TDS with Form 26AS.</AgentUserMessage>
              <AgentAssistantText text="Drag the center grip to resize panes." />
            </AgentConversationLayout>
          </div>
        </ReconciliationWorkspace>
      </div>
    );
  },
};
