import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { EvidencePanel } from './EvidencePanel';

const meta = {
  component: EvidencePanel,
  args: {
    summary: {
      label: 'Project summary',
      description: '01 Nov 2026 – 30 Nov 2026',
      status: { label: 'Below target' },
      details: [{ label: 'Reference ID', value: 'PR-001' }],
      metrics: [
        { label: 'Expected', value: '18' },
        { label: 'Received', value: '12' },
        { label: 'Difference', value: '6' },
      ],
    },
    sections: [
      {
        label: 'Expected records',
        description: 'Project source records',
        columns: [
          { key: 'date', label: 'Date' },
          { key: 'document', label: 'Document' },
          { key: 'reference', label: 'Reference' },
          { key: 'source', label: 'Source record' },
          { key: 'amount', label: 'Amount', kind: 'number' },
        ],
        rows: [
          {
            value: 'r5',
            cells: {
              date: '09 Nov 2026',
              document: 'DOC-05',
              reference: 'REF-05',
              source: { text: 'SOURCE-05', description: 'Row 2' },
              amount: '12',
            },
          },
          {
            value: 'r6',
            cells: {
              date: '23 Nov 2026',
              document: 'DOC-06',
              reference: 'REF-06',
              source: { text: 'SOURCE-06', description: 'Row 3' },
              amount: '6',
            },
          },
        ],
      },
      {
        label: 'Imported records',
        description: 'project-data.csv',
        columns: [
          { key: 'date', label: 'Date' },
          { key: 'source', label: 'Source record' },
          { key: 'received', label: 'Received', kind: 'number' },
        ],
        rows: [
          {
            value: 'i5',
            cells: { date: '09 Nov 2026', source: { text: 'ROW-05', description: 'Row 2' }, received: '12' },
          },
        ],
      },
    ],
    footnote: 'Records are matched by project and reference.',
    detailsUrl: 'https://example.test/records/PR-001',
    onError: fn(),
  },
} satisfies Meta<typeof EvidencePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=17021-625' },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Project summary' })).toBeVisible();
    await expect(canvas.getByRole('table', { name: 'Imported records' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Open details' })).toHaveAttribute(
      'href',
      'https://example.test/records/PR-001',
    );
  },
};

/** Only the summary. */
export const SummaryOnly: Story = {
  args: { sections: undefined, footnote: undefined, detailsUrl: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('table')).toBeNull();
  },
};

/** The summary needs a label. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { summary: {} as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'EvidencePanel', kind: 'props', path: '/summary/label' }),
    );
  },
};
