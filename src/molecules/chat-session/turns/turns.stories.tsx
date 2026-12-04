import type { Meta, StoryObj } from '@storybook/react-vite';
import { File01Icon } from '@hugeicons-pro/core-stroke-standard';
import { TdsWorking as WorkingIndicator } from './WorkingIndicator';
import {
  TdsCardHeader as ChatCardHeader,
  TdsFileReceipt as FileReceipt,
  TdsToolStatus as ToolStatus,
  TdsTurnStepper as TurnStepper,
} from './TurnControls';

const meta = {
  title: 'Molecules/Chat session/Parts/Turns',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Working: Story = {
  render: () => (
    <div className="max-w-md space-y-6">
      <WorkingIndicator
        pending={{ id: 1, kind: 'reconcile', input: '', phase: 1, status: 'running' }}
        onResume={() => undefined}
      />
      <WorkingIndicator
        pending={{ id: 2, kind: 'understand', input: '', phase: 0, status: 'stopped' }}
        onResume={() => undefined}
      />
    </div>
  ),
};

export const CardParts: Story = {
  name: 'In-thread card parts',
  render: () => (
    <div className="max-w-lg space-y-4 rounded-card border border-border bg-card p-4 shadow-card">
      <ChatCardHeader title="Ledger comparison" icon={File01Icon} description="Q3 FY26 · 3 customers" />
      <ToolStatus state="working">Fetching sample statement…</ToolStatus>
      <TurnStepper label="Scope confirmed" kind="scope" state="complete" />
      <FileReceipt name="form-26as.csv" count={1} />
    </div>
  ),
};
