import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { DataTable } from './DataTable';

const meta = {
  component: DataTable,
  args: {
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
          document: 'DOC-05\nDOC-05',
          reference: 'REF-05',
          source: { text: 'SOURCE-05\nSOURCE-05', description: 'Row 2' },
          amount: '12',
        },
      },
      {
        value: 'r6',
        cells: {
          date: '23 Nov 2026',
          document: 'DOC-06\nDOC-06',
          reference: 'REF-06',
          source: { text: 'SOURCE-06\nSOURCE-06', description: 'Row 3' },
          amount: '6',
        },
      },
    ],
    onError: fn(),
  },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=17021-625' },
  },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Expected records' });
    await expect(table).toHaveAccessibleDescription('Project source records');
    await expect(canvas.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Date',
      'Document',
      'Reference',
      'Source record',
      'Amount',
    ]);
    await expect(canvas.getByText('Row 3')).toBeVisible();
  },
};

/** Status badges and an emphasised column. */
export const WithStatus: Story = {
  args: {
    label: 'Projects',
    description: undefined,
    columns: [
      { key: 'project', label: 'Project' },
      { key: 'difference', label: 'Difference', kind: 'number', emphasis: true },
      { key: 'status', label: 'Status', kind: 'badge' },
    ],
    rows: [
      {
        value: 'juniper',
        cells: {
          project: { text: 'Juniper Studio', description: 'PR0001' },
          difference: '6',
          status: { text: 'Below target', tone: 'warning' },
        },
      },
      {
        value: 'cedar',
        cells: {
          project: { text: 'Cedar Workspace', description: 'PR0002' },
          difference: '0',
          status: { text: 'Matched', tone: 'success' },
        },
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Matched')).toBeVisible();
  },
};

export const Empty: Story = {
  args: { rows: [], emptyMessage: 'No records for this period' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No records for this period')).toBeVisible();
  },
};

/** Long tables scroll under a fixed heading. */
export const Scrolling: Story = {
  args: {
    maxHeight: 200,
    rows: Array.from({ length: 12 }, (_, index) => ({
      value: `r${index}`,
      cells: {
        date: `${String(index + 1).padStart(2, '0')} Nov 2026`,
        reference: `REF-${index}`,
        amount: String(index * 3),
      },
    })),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Expected records' })).toHaveAttribute('tabindex', '0');
  },
};

/** Each row needs a `value`. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { rows: [{ cells: {} } as never] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'DataTable', kind: 'props', path: '/rows/0/value' }),
    );
  },
};
