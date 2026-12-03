import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  AgentConversationLayout,
  AgentUserMessage,
} from "./AgentConversationLayout";
import { ReconciliationWorkspace } from "./ReconciliationWorkspace";
import { AgentAssistantText } from "@/molecules/AgentAssistantText";
import { AgentPromptComposer } from "@/organisms/AgentPromptComposer";

const meta: Meta = { title: "Templates/Overview" };
export default meta;
type Story = StoryObj;

export const ConversationLayout: Story = {
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <AgentConversationLayout
        title="Live reconciliation"
        label="Chat session"
        contained
        composer={
          <AgentPromptComposer
            value={value}
            onChange={setValue}
            placeholder="Message…"
            inputLabel="Message"
            micLabel="Dictate"
            sendLabel="Send"
            onSubmit={(e) => e.preventDefault()}
          />
        }
      >
        <AgentUserMessage>Compare July–September credits.</AgentUserMessage>
        <AgentAssistantText text="I'll start with Form 26AS for Acme Corp." />
      </AgentConversationLayout>
    );
  },
};

export const SplitWorkspace: Story = {
  render: () => (
    <div className="h-[420px] border border-border">
      <ReconciliationWorkspace
        review={{
          title: "Source records",
          content: <p className="p-4 text-p-sm">Review pane for finance / TDS evidence.</p>,
          resizable: true,
          closeIcon: true,
        }}
        onCloseReview={() => undefined}
      >
        <AgentConversationLayout title="Chat" label="Chat column">
          <AgentAssistantText text="Evidence opens in the review column on large screens." />
        </AgentConversationLayout>
      </ReconciliationWorkspace>
    </div>
  ),
};