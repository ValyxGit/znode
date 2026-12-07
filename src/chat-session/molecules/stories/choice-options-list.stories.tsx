import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '@/primitives/button';
import { DateField } from '@/primitives/date-field';
import { Label } from '@/primitives/label';
import { ChatCardHeader } from '@/chat-session/atoms/ChatCardHeader';
import { tdsNumberShortcutHint } from '@/chat-session/_internal/optionShortcuts';
import { ChoiceOptionRow } from '@/chat-session/molecules/ChoiceOptionRow';
import { ChoiceOptionTextRow } from '@/chat-session/molecules/ChoiceOptionTextRow';
import { ChoiceOptionsList } from '@/chat-session/molecules/ChoiceOptionsList';
import { tdsCard } from '@/chat-session/atoms/ChatCardSurface';
const meta = {
  title: 'Chat session/Molecules/Single-select list',
  id: 'molecules-chat-session-molecules-single-select-list',
  component: ChoiceOptionsList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Pattern **`singleSelectList`** (see `docs/chat-interaction-catalog.md`). Molecule only — LLM emits `ChoiceBlock` / `DateRangeBlock`, not this name.',
      },
    },
  },
} satisfies Meta<typeof ChoiceOptionsList>;

export default meta;
type Story = StoryObj<typeof ChoiceOptionsList>;

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <form className={`${tdsCard} mx-auto max-w-lg flex flex-col gap-3`} onSubmit={(e) => e.preventDefault()}>
      <ChatCardHeader
        title="Reconciliation period"
        actions={<span className="text-p-xs text-muted-foreground">{tdsNumberShortcutHint}</span>}
      />
      {children}
    </form>
  );
}

export const PresetRowsOnly: Story = {
  name: 'Presets only',
  render: () => (
    <CardShell>
      <ChoiceOptionsList
        items={[
          {
            kind: 'preset',
            id: '1',
            shortcut: 1,
            label: 'Last month',
            description: '1 Aug – 31 Aug 2026',
            onSelect: fn(),
          },
          {
            kind: 'preset',
            id: '2',
            shortcut: 2,
            label: 'Last quarter',
            description: '1 Jul – 30 Sep 2026',
            onSelect: fn(),
          },
        ]}
      />
    </CardShell>
  ),
};

function LastRowDateRangeDemo() {
  const [custom, setCustom] = useState(false);
  const [start, setStart] = useState('2026-07-01');
  const [end, setEnd] = useState('2026-09-30');
  return (
    <CardShell>
      <ChoiceOptionsList
        items={[
          {
            kind: 'preset',
            id: 'q3',
            shortcut: 1,
            label: 'July–September 2026',
            onSelect: fn(),
          },
          {
            kind: 'expandable',
            id: 'custom',
            shortcut: 2,
            label: 'Custom range',
            expanded: custom,
            panelId: 'custom-panel',
            onToggle: () => setCustom(!custom),
            panel: (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="story-start">Start date</Label>
                    <DateField id="story-start" value={start} onChange={setStart} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="story-end">End date</Label>
                    <DateField id="story-end" value={end} onChange={setEnd} />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary">
                    Use date range
                  </Button>
                </div>
              </>
            ),
          },
        ]}
      />
    </CardShell>
  );
}

export const LastRowExpandDateRange: Story = {
  name: 'Last row → date range panel',
  render: () => <LastRowDateRangeDemo />,
};

export const ChoiceOptionRowOnly: Story = {
  name: 'Building block: option row',
  render: () => (
    <div className="mx-auto max-w-lg space-y-1 rounded-tile border border-border bg-card p-4">
      <ChoiceOptionRow shortcut={1} label="July–September 2026" description="Q3 FY26" onSelect={fn()} />
      <ChoiceOptionRow shortcut={2} label="Custom range" expanded={false} ariaControls="demo-panel" onSelect={fn()} />
    </div>
  ),
};

export const ChoiceOptionTextRowOnly: Story = {
  name: 'Building block: Other text row',
  render: () => (
    <div className="mx-auto max-w-lg rounded-tile border border-border bg-card p-4">
      <ChoiceOptionTextRow shortcut={4} label="Other date range" onSubmit={fn()} />
    </div>
  ),
};

export const LastRowTextOther: Story = {
  name: 'Last row → text (Other)',
  render: () => (
    <CardShell>
      <ChoiceOptionsList
        items={[
          {
            kind: 'preset',
            id: 'q3',
            shortcut: 1,
            label: 'July–September 2026',
            onSelect: fn(),
          },
          {
            kind: 'text',
            id: 'other',
            shortcut: 2,
            label: 'Other date range',
            onSubmit: fn(),
          },
        ]}
      />
    </CardShell>
  ),
};
