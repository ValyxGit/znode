import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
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

/**
 * A cell with `href` links to its file. With `isPreviewable`, an Excel or CSV file opens in a side panel; any other
 * file, or one without it, downloads.
 */
export const WithFiles: Story = {
  args: {
    label: 'Files from this run',
    description: undefined,
    columns: [
      { key: 'file', label: 'File' },
      { key: 'rows', label: 'Rows', kind: 'number' },
      { key: 'status', label: 'Status', kind: 'badge' },
    ],
    rows: [
      {
        value: 'ledger',
        cells: {
          file: {
            text: 'seller-ledger.xlsx',
            description: 'Opens in the side panel',
            href: '/aiWorkflow/documents/file?documentRef=aiwfdoc_3f9c',
            isPreviewable: true,
          },
          rows: '1,204',
          status: { text: 'Matched', tone: 'success' },
        },
      },
      {
        value: 'export',
        cells: {
          file: {
            text: 'bank-export.csv',
            description: 'Downloads',
            href: '/aiWorkflow/documents/file?documentRef=aiwfdoc_71b2',
          },
          rows: '318',
          status: { text: 'Matched', tone: 'success' },
        },
      },
      {
        value: 'statement',
        cells: {
          file: {
            text: 'statement-q4.pdf',
            description: 'Downloads: not a spreadsheet',
            href: '/aiWorkflow/documents/file?documentRef=aiwfdoc_90ad',
            isPreviewable: true,
          },
          status: { text: 'Not read', tone: 'warning' },
        },
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Preview seller-ledger.xlsx' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Download bank-export.csv' })).toHaveAttribute(
      'href',
      '/aiWorkflow/documents/file?documentRef=aiwfdoc_71b2',
    );
    await expect(canvas.getByRole('link', { name: 'Download statement-q4.pdf' })).toBeVisible();
  },
};

export const Empty: Story = {
  args: { rows: [], emptyMessage: 'No records for this period' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No records for this period')).toBeVisible();
  },
};

/** The heading and 5 rows are in view; the rest scroll under the fixed heading. */
export const Scrolling: Story = {
  args: {
    rows: Array.from({ length: 12 }, (_, index) => ({
      value: `r${index}`,
      cells: {
        date: `${String(index + 1).padStart(2, '0')} Nov 2026`,
        reference: `REF-${index}`,
        source: index % 3 === 0 ? { text: `SOURCE-${index}`, description: `Row ${index + 2}` } : `SOURCE-${index}`,
        amount: String(index * 3),
      },
    })),
  },
  play: async ({ canvas }) => {
    const region = canvas.getByRole('region', { name: 'Expected records' });
    await expect(region).toHaveAttribute('tabindex', '0');
    // rows[0] is the heading; rows[5] the fifth record, rows[6] the first one scrolled out of view.
    const rows = canvas.getAllByRole('row');
    await waitFor(() => {
      const bottom = region.getBoundingClientRect().bottom;
      expect(rows[5]!.getBoundingClientRect().bottom).toBeLessThanOrEqual(bottom);
      expect(rows[6]!.getBoundingClientRect().top).toBeGreaterThanOrEqual(bottom - 2);
    });
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
  },
};

/**
 * Many columns keep a readable width and scroll sideways. Drag the edge of a heading to resize its column;
 * double-click the edge to reset it. Widths last until the table is rendered again.
 */
export const ResizeColumns: Story = {
  args: {
    label: 'Open invoices',
    description: 'Customer ledger export',
    columns: [
      { key: 'customer', label: 'Customer' },
      { key: 'invoice', label: 'Invoice' },
      { key: 'issued', label: 'Issued' },
      { key: 'due', label: 'Due date' },
      { key: 'reference', label: 'Payment reference' },
      { key: 'note', label: 'Collector note' },
      { key: 'status', label: 'Status', kind: 'badge' },
      { key: 'amount', label: 'Outstanding', kind: 'number' },
    ],
    rows: [
      {
        value: 'inv-1042',
        cells: {
          customer: { text: 'Juniper Studio Holdings', description: 'C-00418' },
          invoice: 'INV-1042',
          issued: '02 Oct 2026',
          due: '01 Nov 2026',
          reference: 'JUNIPER-OCT-RETAINER-2026',
          note: 'Promised to pay after the board approves the revised statement of work next week.',
          status: { text: 'Overdue', tone: 'danger' },
          amount: '12,400.00',
        },
      },
      {
        value: 'inv-1057',
        cells: {
          customer: { text: 'Cedar Workspace', description: 'C-00122' },
          invoice: 'INV-1057',
          issued: '09 Oct 2026',
          due: '08 Nov 2026',
          reference: 'CEDAR-1057',
          note: 'Disputed line 3.',
          status: { text: 'Disputed', tone: 'warning' },
          amount: '3,180.50',
        },
      },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const region = canvas.getByRole('region', { name: 'Open invoices' });
    const drag = async (name: string, by: number) => {
      const handle = canvas
        .getByRole('columnheader', { name })
        .querySelector<HTMLElement>('[data-slot="column-resizer"]')!;
      const { x, y } = handle.getBoundingClientRect();
      await userEvent.pointer([
        { keys: '[MouseLeft>]', target: handle, coords: { clientX: x + 4, clientY: y + 4 } },
        { coords: { clientX: x + 4 + by, clientY: y + 4 } },
        { keys: '[/MouseLeft]' },
      ]);
      return handle;
    };

    const table = canvas.getByRole('table');
    const customer = canvas.getByRole('columnheader', { name: 'Customer' });
    const before = customer.getBoundingClientRect().width;
    const handle = await drag('Customer', -60);
    await expect(customer.getBoundingClientRect().width).toBeCloseTo(before - 60, 0);
    // Narrower columns never leave the table short of its box: the last column takes the rest.
    await expect(table.getBoundingClientRect().width).toBeGreaterThanOrEqual(region.clientWidth - 1);

    await drag('Customer', 140);
    await expect(customer.getBoundingClientRect().width).toBeCloseTo(before + 80, 0);

    // Wider than the box: the table scrolls sideways inside its border.
    await drag('Collector note', region.clientWidth);
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);

    // Double-click: back to the width the column started at.
    await userEvent.dblClick(handle);
    await expect(customer.getBoundingClientRect().width).toBeLessThanOrEqual(before);
  },
};

/** Drag a column's grip sideways to move the column. The order lasts until the table is rendered again. */
export const MoveColumns: Story = {
  args: { ...ResizeColumns.args },
  play: async ({ canvas, userEvent }) => {
    const grip = canvas
      .getByRole('columnheader', { name: 'Customer' })
      .querySelector<HTMLElement>('[data-slot="column-grip"]')!;
    const start = grip.getBoundingClientRect();
    const issued = canvas.getByRole('columnheader', { name: 'Issued' }).getBoundingClientRect();
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: grip, coords: { clientX: start.x + 4, clientY: start.y + 4 } },
      { coords: { clientX: issued.left + issued.width * 0.75, clientY: start.y + 4 } },
      { keys: '[/MouseLeft]' },
    ]);
    await expect(canvas.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Invoice',
      'Issued',
      'Customer',
      'Due date',
      'Payment reference',
      'Collector note',
      'Status',
      'Outstanding',
    ]);
    // The cells move with their heading.
    await expect(canvas.getAllByRole('row')[1]!.children[2]).toHaveTextContent('Juniper Studio Holdings');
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
