import type { Meta, StoryObj } from "@storybook/react";
import { AgentAssistantText } from "@/molecules/AgentAssistantText";
import {
  AgentConversationLayout,
  AgentUserMessage,
} from "@/templates/AgentConversationLayout";
import { TdsChatHeaderActions as ChatHeaderActions } from "@/molecules/TdsChatActions";
import { AgentPromptComposer } from "@/organisms/AgentPromptComposer";
import { useState } from "react";

function TranscriptDemo() {
  const [value, setValue] = useState("");
  return (
    <AgentConversationLayout
      title="Q3 TDS reconciliation"
      label="Chat session"
      actions={<ChatHeaderActions onAction={() => undefined} />}
      composer={
        <AgentPromptComposer
          value={value}
          onChange={setValue}
          placeholder="Ask a follow-up…"
          inputLabel="Message"
          micLabel="Dictate"
          sendLabel="Send"
          onSubmit={(e) => e.preventDefault()}
        />
      }
    >
      <AgentUserMessage>Compare Q3 credits against Form 26AS for Acme Corp.</AgentUserMessage>
      <AgentAssistantText text="I'll reconcile TDS credits for Acme Corp for Jul–Sep 2025. First I need your ledger export." />
    </AgentConversationLayout>
  );
}

const meta: Meta<typeof TranscriptDemo> = {
  title: "Composites/Chat transcript",
  component: TranscriptDemo,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof TranscriptDemo>;

export const Default: Story = {};