import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AgentChatTitle } from './ChatTitle';
import { TdsChatActionDialog, TdsChatHeaderActions, TdsChatMenu } from './ChatActions';

const meta = {
  title: 'Molecules/Chat session/Parts/Chrome',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ChatTitle: Story = {
  name: 'Chat title',
  render: function Render() {
    const [title, setTitle] = useState('Q3 reconciliation — Acme');
    return <AgentChatTitle title={title} onRename={setTitle} />;
  },
};

export const HeaderActions: Story = {
  name: 'Header actions',
  render: function Render() {
    const [dialog, setDialog] = useState<'rename' | 'delete' | null>(null);
    return (
      <div className="flex items-center gap-2">
        <TdsChatHeaderActions onAction={(a) => a !== 'workflow' && setDialog(a)} />
        <TdsChatMenu onAction={(a) => a !== 'workflow' && setDialog(a)} />
        {dialog && (
          <TdsChatActionDialog
            action={dialog}
            title="Q3 reconciliation"
            onClose={() => setDialog(null)}
            onSave={() => setDialog(null)}
            onDelete={() => setDialog(null)}
          />
        )}
      </div>
    );
  },
};
