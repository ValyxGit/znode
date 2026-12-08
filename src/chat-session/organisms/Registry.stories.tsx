import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Chat session/Organisms/Registry',
  id: 'molecules-chat-session-molecules-blocks',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'LLM-emitted block components (`chat-llm-metadata.json` → `blocks`). Open each block story under **Organisms** for live UI; validate payloads with `schemas/samples/agent-interaction-card-*.json`. Older LLM alias names resolve in the host registry — stories use canonical exports.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const rows = [
  {
    block: 'TabbedMultiSelect',
    pattern: 'multiSelectScope',
    story: 'chat-session-organisms-tabbedmultiselect--master-card-journal-mode',
    sample: 'agent-interaction-card-customer-scope.json',
  },
  {
    block: 'TabbedMultiSelect',
    pattern: 'tabbedMultiSelect',
    story: 'chat-session-organisms-tabbedmultiselect--items-and-groups',
    sample: 'agent-session-tabbed-multi-select.json',
  },
  {
    block: 'ChoiceList',
    pattern: 'singleSelectList',
    story: 'chat-session-organisms-choicelist--period-choice-in-card',
    sample: 'agent-interaction-card-period-choice.json',
  },
  {
    block: 'DateRangePicker',
    pattern: 'dateRange',
    story: 'chat-session-molecules-date-range--presets-in-card',
    sample: '—',
  },
  {
    block: 'FileSourcePicker',
    pattern: 'fileAndSource',
    story: 'chat-session-organisms-filesourcepicker--empty',
    sample: '—',
  },
  {
    block: 'ConnectionForm',
    pattern: 'fileAndSource',
    story: 'chat-session-organisms-connectionform--saved-accounts',
    sample: '—',
  },
  {
    block: 'StructuredForm',
    pattern: 'structuredEdit',
    story: 'chat-session-organisms-structuredform--default',
    sample: '—',
  },
  {
    block: 'QuestionFrame',
    pattern: 'wrapper',
    story: 'chat-session-organisms-questionframe--wraps-child-block',
    sample: '—',
  },
];

export const BlockRegistry: Story = {
  name: 'Block registry',
  render: () => (
    <div className="max-w-3xl space-y-4 text-p-sm">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2 pr-4 font-medium">Block</th>
            <th className="py-2 pr-4 font-medium">Pattern</th>
            <th className="py-2 pr-4 font-medium">Story id (sidebar)</th>
            <th className="py-2 font-medium">Sample JSON</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.block}-${row.pattern}-${row.story}`} className="border-b border-border/60">
              <td className="py-2 pr-4">
                <code>{row.block}</code>
              </td>
              <td className="py-2 pr-4 text-muted-foreground">{row.pattern}</td>
              <td className="py-2 pr-4 text-muted-foreground">
                <code>{row.story}</code>
              </td>
              <td className="py-2 text-muted-foreground">
                {row.sample === '—' ? '—' : <code>schemas/samples/{row.sample}</code>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-muted-foreground">
        Master card shell: host mounts <code>ChatInteractionCard</code> (zoolander) with{' '}
        <code>turn.interactionCard</code> — not a znode export.
      </p>
    </div>
  ),
};
