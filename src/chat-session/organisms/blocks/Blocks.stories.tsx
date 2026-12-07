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
          'LLM-emitted block components (`chat-llm-metadata.json` → `blocks`). Open each block story under **Organisms** for live UI; validate output with `schemas/samples/agent-interaction-card-*.json`.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const rows = [
  {
    block: 'CustomerScopeBlock',
    pattern: 'multiSelectScope',
    story: 'organisms-customerscopeblock--master-card-mode',
    sample: 'agent-interaction-card-customer-scope.json',
  },
  {
    block: 'ChoiceBlock',
    pattern: 'singleSelectList',
    story: 'organisms-choiceblock--period-question',
    sample: 'agent-interaction-card-period-choice.json',
  },
  { block: 'DateRangeBlock', pattern: 'dateRange', story: 'organisms-daterangeblock--presets-and-custom', sample: '—' },
  { block: 'FileUploadBlock', pattern: 'fileAndSource', story: 'organisms-fileuploadblock--empty', sample: '—' },
  {
    block: 'PortalConnectBlock',
    pattern: 'fileAndSource',
    story: 'organisms-portalconnectblock--saved-accounts',
    sample: '—',
  },
  {
    block: 'EmailDraftBlock',
    pattern: 'structuredEdit',
    story: 'organisms-emaildraftblock--edit-and-send',
    sample: '—',
  },
  { block: 'QuestionFrame', pattern: 'wrapper', story: 'organisms-questionframe--wraps-child-block', sample: '—' },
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
            <th className="py-2 font-medium">Sample JSON</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.block} className="border-b border-border/60">
              <td className="py-2 pr-4">
                <code>{row.block}</code>
              </td>
              <td className="py-2 pr-4 text-muted-foreground">{row.pattern}</td>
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
