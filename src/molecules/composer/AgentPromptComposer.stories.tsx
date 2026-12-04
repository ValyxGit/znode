import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AgentPromptComposer } from './AgentPromptComposer';
import { AgentPromptUploadMenu } from '@/molecules/chat-session/composer/PromptAttachments';

const meta: Meta<typeof AgentPromptComposer> = {
  title: 'Molecules/Composer/AgentPromptComposer',
  component: AgentPromptComposer,
};

export default meta;
type Story = StoryObj<typeof AgentPromptComposer>;

export const Default: Story = {
  render: function Render() {
    const [value, setValue] = useState('');
    return (
      <div className="max-w-2xl">
        <AgentPromptComposer
          value={value}
          onChange={setValue}
          placeholder="Ask a follow-up…"
          inputLabel="Message"
          micLabel="Dictate"
          sendLabel="Send"
          onSubmit={(e) => e.preventDefault()}
          leadingActions={<AgentPromptUploadMenu disabled={false} onUpload={() => undefined} />}
        />
      </div>
    );
  },
};

export const WithStop: Story = {
  render: () => (
    <AgentPromptComposer
      value=""
      onChange={() => undefined}
      placeholder="…"
      inputLabel="Message"
      micLabel="Dictate"
      sendLabel="Send"
      onSubmit={(e) => e.preventDefault()}
      onStop={() => undefined}
    />
  ),
};
