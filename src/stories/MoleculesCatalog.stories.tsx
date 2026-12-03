import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { AgentAssistantText } from "@/molecules/AgentAssistantText";
import { AgentNeedsAttention } from "@/molecules/AgentNeedsAttention";
import { AgentChatTitle } from "@/molecules/AgentChatTitle";
import {
  TdsChatHeaderActions,
  TdsChatMenu,
  TdsChatActionDialog,
} from "@/molecules/TdsChatActions";
import { MultiSelectList } from "@/molecules/MultiSelectList";
import { TdsWorking as WorkingIndicator } from "@/molecules/tds/TdsWorking";
import {
  TdsCardHeader as ChatCardHeader,
  TdsToolStatus as ToolStatus,
  TdsTurnStepper as TurnStepper,
  TdsFileReceipt as FileReceipt,
} from "@/molecules/tds/TdsTurnControls";
import { File01Icon } from "@hugeicons-pro/core-stroke-standard";

const meta: Meta = { title: "Molecules/Overview" };
export default meta;
type Story = StoryObj;

export const AssistantMessage: Story = {
  render: () => (
    <AgentAssistantText text="I'll compare Q3 TDS credits against Form 26AS for the customers you selected." />
  ),
};

export const NeedsAttention: Story = {
  render: () => (
    <AgentNeedsAttention
      items={[
        { id: "1", kind: "tds", title: "TDS reconciliation", reason: "Waiting for statement upload" },
        { id: "2", kind: "finance", title: "Finance investigation", reason: "Review short credits" },
      ]}
      onOpen={() => undefined}
      onViewAll={() => undefined}
    />
  ),
};

export const ChatTitle: Story = {
  render: function Render() {
    const [title, setTitle] = useState("Q3 reconciliation — Acme");
    return <AgentChatTitle title={title} onRename={setTitle} />;
  },
};

export const ChatChrome: Story = {
  render: function Render() {
    const [dialog, setDialog] = useState<"rename" | "delete" | null>(null);
    return (
      <div className="flex items-center gap-2">
        <TdsChatHeaderActions onAction={(a) => a !== "workflow" && setDialog(a)} />
        <TdsChatMenu onAction={(a) => a !== "workflow" && setDialog(a)} />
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

export const WorkingStates: Story = {
  render: () => (
    <div className="max-w-md space-y-6">
      <WorkingIndicator
        pending={{ id: 1, kind: "reconcile", input: "", phase: 1, status: "running" }}
        onResume={() => undefined}
      />
      <WorkingIndicator
        pending={{ id: 2, kind: "understand", input: "", phase: 0, status: "stopped" }}
        onResume={() => undefined}
      />
    </div>
  ),
};

export const InThreadCardParts: Story = {
  render: () => (
    <div className="max-w-lg space-y-4 rounded-card border border-border bg-card p-4 shadow-card">
      <ChatCardHeader title="Ledger comparison" icon={File01Icon} description="Q3 FY26 · 3 customers" />
      <ToolStatus state="working">Fetching sample statement…</ToolStatus>
      <TurnStepper label="Scope confirmed" kind="scope" state="complete" />
      <FileReceipt name="form-26as.csv" count={1} />
    </div>
  ),
};

export const MultiSelect: Story = {
  render: function Render() {
    const [ids, setIds] = useState(["a", "c"]);
    return (
      <MultiSelectList
        aria-label="Customers"
        selectedIds={ids}
        onChange={setIds}
        options={[
          { id: "a", label: "Acme Corp" },
          { id: "b", label: "Globex" },
          { id: "c", label: "Initech" },
        ]}
      />
    );
  },
};