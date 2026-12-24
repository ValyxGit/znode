import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';
import * as XLSX from 'xlsx';
import { filterValue, spreadsheetGrid } from '@/test-utils/spreadsheetGrid';
import { Spreadsheet } from './Spreadsheet';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const imported = [
  {
    name: 'Imported data',
    rows: [
      ['id', 'reference', 'date', 'quantity'],
      ['ROW-07', 'PR-002', '2026-11-14', '12'],
    ],
  },
];

const report = [
  {
    name: 'Project data',
    rows: [
      ['Project', 'Project ID', 'Reference', 'Documents', 'Expected', 'Received', 'Difference', 'Status'],
      ['Cedar Workspace', 'PR0002', 'PR-002', 'DOC-07', '9', '9', '0', 'Matched'],
    ],
  },
];

/** Amounts and dates as text, as a ledger export has them: as plain text 9,500 would sort after 1,18,000. */
const ledger = [
  {
    name: 'Ledger',
    rows: [
      ['Invoice', 'Customer', 'Date', 'Amount', 'Status'],
      ['INV-1042', 'Juniper Studio', '02-Apr-26', '1,18,000.00', 'Open'],
      ['INV-1047', 'Cedar Workspace', '18-Mar-26', '9,500.00', 'Paid'],
      ['INV-1051', 'Acorn Traders', '27-Jan-26', '42,750.50', 'Overdue'],
      ['INV-1053', 'Juniper Studio', '11-Apr-26', '(2,000.00)', 'Open'],
      ['INV-1060', 'Birch & Co', '05-Feb-26', '18,000.00', 'Paid'],
      ['INV-1064', 'Acorn Traders', '30-Mar-26', '780.00', 'Open'],
    ],
  },
];

const csv =
  'Deductor,TAN,Date,Amount\nJuniper Studio,BLRJ12345A,2026-10-04,"18,000.00"\nCedar Workspace,BLRC67890B,2026-10-11,"9,500.00"';

/** A ledger recon workbook whose summary links to its annex, as the recon export does: "#'Annex 1'!A3". */
function reconWorkbook() {
  const summary = XLSX.utils.aoa_to_sheet([
    ['Particular', 'Annexure', 'Rows', 'Go to rows'],
    ['Recorded by both and agreed', 'Matched', '3,112', ''],
    ['Recorded by VG but missed by Vasanth', 'Annex 1', '2', 'Click here'],
  ]);
  summary.D3.l = { Target: "#'Annex 1'!A3" };
  const annex = XLSX.utils.aoa_to_sheet([
    ['Date', 'Voucher', 'Amount'],
    ['2026-04-02', 'INV-1042', '1,18,000.00'],
    ['2026-04-03', 'INV-1047', '9,500.00'],
  ]);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, summary, 'Summary');
  XLSX.utils.book_append_sheet(book, annex, 'Annex 1');
  const base64 = XLSX.write(book, { type: 'base64', bookType: 'xlsx' }) as string;
  return `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;
}

const meta = {
  component: Spreadsheet,
  args: {
    fieldName: 'statement',
    fileName: 'project-data.csv',
    value: imported,
    allowEdit: true,
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof Spreadsheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma "Spreadsheet editor / Imported data". Typing over a cell replaces it; Enter sends the whole workbook. */
export const Default: Story = {
  parameters: figma('17064-8149'),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const grid = await spreadsheetGrid(canvasElement);
    await grid.expectCell('A2');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('ROW-07');
    grid.press(['ArrowRight']);
    await grid.expectCell('B2');
    const bar = canvas.getByRole('textbox', { name: 'Selected cell value' });
    await userEvent.clear(bar);
    await userEvent.type(bar, 'PR-009{Enter}');
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith({
        fieldName: 'statement',
        component: 'Spreadsheet',
        value: [
          {
            name: 'Imported data',
            rows: [
              ['id', 'reference', 'date', 'quantity'],
              ['ROW-07', 'PR-009', '2026-11-14', '12'],
            ],
          },
        ],
        trigger: 'commit',
        valid: true,
      }),
    );
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

/**
 * Typing on a cell replaces it, and stays as typed: "007" keeps its zeros. A range copied from Excel pastes from the
 * selected cell on; one past 500 rows or 50 columns is refused.
 */
export const TypeAndPaste: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const grid = await spreadsheetGrid(canvasElement);
    const lastRows = () => (args.onChange as ReturnType<typeof fn>).mock.lastCall?.[0].value[0].rows;
    grid.press(['ArrowDown']);
    await grid.expectCell('A3');
    await grid.type('007');
    grid.press(['Enter']);
    await waitFor(() => expect(lastRows()?.[2]).toEqual(['007', '', '', '']));
    await grid.expectCell('A4');

    grid.paste('R8\tPR-3\tx\t4\tExtra\nR9\tPR-4\ty\t7\tMore');
    await waitFor(() =>
      expect(lastRows()?.slice(3)).toEqual([
        ['R8', 'PR-3', 'x', '4', 'Extra'],
        ['R9', 'PR-4', 'y', '7', 'More'],
      ]),
    );

    await grid.expectCell('A4');

    const sent = (args.onChange as ReturnType<typeof fn>).mock.calls.length;
    grid.paste(Array.from({ length: 600 }, () => 'x').join('\n'));
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'That goes past this sheet’s 500 rows or 50 columns.',
    );
    await expect(args.onChange).toHaveBeenCalledTimes(sent);
  },
};

/** Figma "Spreadsheet editor / Report": a read-only preview. In the 547px panel its columns scroll sideways. */
export const Report: Story = {
  parameters: figma('17064-8350'),
  args: { value: report, allowEdit: false, fileName: 'project-data-report.xlsx' },
  play: async ({ args, canvas, canvasElement }) => {
    const grid = await spreadsheetGrid(canvasElement);
    grid.press(['ArrowRight', 'ArrowRight']);
    await grid.expectCell('C2');
    grid.press(['x', 'Delete']);
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('PR-002');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/**
 * The button on each heading sorts and filters by that column (Alt+↓ from the keyboard). Amounts sort by size and
 * dates by time, though the cells show the file's text. Rows keep their numbers from the file, and nothing is sent.
 */
export const SortAndFilter: Story = {
  args: { value: ledger, allowEdit: false, fileName: 'ledger.xlsx' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const grid = await spreadsheetGrid(canvasElement);
    const bar = canvas.getByRole('textbox', { name: 'Selected cell value' });
    grid.press(['ArrowRight', 'ArrowRight', 'ArrowRight']);
    await grid.expectCell('D2');
    grid.openSortAndFilter();
    await userEvent.click(await screen.findByText('Descending'));
    grid.clickRow(2);
    await waitFor(() => expect(bar).toHaveValue('INV-1042')); // 1,18,000.00
    grid.clickRow(3);
    await waitFor(() => expect(bar).toHaveValue('INV-1051')); // 42,750.50
    await grid.expectCell('A4');
    grid.clickRow(7);
    await waitFor(() => expect(bar).toHaveValue('INV-1053')); // (2,000.00)
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** "By conditions" compares: its list of conditions opens over the panel, and amounts compare by size. */
export const FilterByCondition: Story = {
  args: { value: ledger, allowEdit: false, fileName: 'ledger.xlsx' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const grid = await spreadsheetGrid(canvasElement);
    const bar = canvas.getByRole('textbox', { name: 'Selected cell value' });
    grid.press(['ArrowRight', 'ArrowRight', 'ArrowRight']);
    await grid.expectCell('D2');
    grid.openSortAndFilter();
    await userEvent.click(await screen.findByText('By conditions'));
    await userEvent.click(await screen.findByRole('button', { name: 'None' }));
    const condition = await screen.findByRole('menuitemradio', { name: 'Greater than' });
    // On top of the panel, not behind it: what the pointer meets there is the condition.
    await waitFor(() => {
      const { left, top, width, height } = condition.getBoundingClientRect();
      const met = document.elementFromPoint(left + width / 2, top + height / 2);
      return expect(condition.contains(met)).toBe(true);
    });
    await userEvent.click(condition);
    await userEvent.type(await screen.findByPlaceholderText('Input Values'), '40000');
    await userEvent.click(screen.getByText('Confirm'));
    grid.clickRow(3);
    await waitFor(() => expect(bar).toHaveValue('INV-1051')); // 42,750.50; 9,500.00 is hidden
    await grid.expectCell('A4');
  },
};

/**
 * `allowSelectRows`: tick rows by their number (Shift for a run of rows, the corner for all, Space from the keyboard).
 * The answer has each ticked row with its number in the file and its cells. Ticks stay with their row when sorted.
 */
export const SelectRows: Story = {
  args: { value: ledger, allowEdit: false, allowSelectRows: true, required: true, fileName: 'ledger.xlsx' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const grid = await spreadsheetGrid(canvasElement);
    const cedar = { row: 3, cells: ['INV-1047', 'Cedar Workspace', '18-Mar-26', '9,500.00', 'Paid'] };
    const birch = { row: 6, cells: ['INV-1060', 'Birch & Co', '05-Feb-26', '18,000.00', 'Paid'] };
    grid.clickRowNumber(6);
    grid.clickRowNumber(3);
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ value: [{ ...ledger[0], selectedRows: [cedar, birch] }], valid: true }),
      ),
    );
    await expect(canvas.getByText('2 rows selected')).toBeVisible();

    // Sorted by invoice, last first, INV-1064 is on top; the ticks are still on the same invoices.
    grid.openSortAndFilter();
    await userEvent.click(await screen.findByText('Descending'));
    grid.clickRowNumber(2);
    await waitFor(() => expect(canvas.getByText('3 rows selected')).toBeVisible());
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: [
          {
            ...ledger[0],
            selectedRows: [
              cedar,
              birch,
              { row: 7, cells: ['INV-1064', 'Acorn Traders', '30-Mar-26', '780.00', 'Open'] },
            ],
          },
        ],
      }),
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: ledger,
        valid: false,
        issues: [{ path: '/', message: 'Select at least one row.' }],
      }),
    );
  },
};

/** Rows a filter hides are unticked: what is sent is what the user can see. */
export const FilterDropsHiddenRows: Story = {
  args: { value: ledger, allowEdit: false, allowSelectRows: true, fileName: 'ledger.xlsx' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const grid = await spreadsheetGrid(canvasElement);
    grid.clickRowNumber(2); // INV-1042, Open
    grid.clickRowNumber(3); // INV-1047, Paid
    await waitFor(() => expect(canvas.getByText('2 rows selected')).toBeVisible());
    grid.press(['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight']);
    await grid.expectCell('E2');
    grid.openSortAndFilter();
    await screen.findByText('Overdue');
    await userEvent.click(filterValue(document.body, 'Paid'));
    await userEvent.click(screen.getByText('Confirm'));
    await waitFor(() => expect(canvas.getByText('1 row selected')).toBeVisible());
    const [event] = (args.onChange as ReturnType<typeof fn>).mock.lastCall as [
      { value: { selectedRows: { row: number }[] }[] },
    ];
    await expect(event.value[0].selectedRows.map(({ row }) => row)).toEqual([2]);
  },
};

/** The host passes a file (here a CSV data URL); SheetJS reads it in the browser. Download gives the file back as it is. */
export const FromFile: Story = {
  args: {
    value: undefined,
    allowEdit: false,
    fileName: 'form26as.csv',
    src: `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`,
  },
  play: async ({ canvas, canvasElement }) => {
    const grid = await spreadsheetGrid(canvasElement);
    const bar = canvas.getByRole('textbox', { name: 'Selected cell value' });
    await expect(bar).toHaveValue('Juniper Studio');
    // Quoted commas stay in the cell; the delimiter comes from the header line.
    grid.press(['ArrowRight', 'ArrowRight', 'ArrowRight']);
    await waitFor(() => expect(bar).toHaveValue('18,000.00'));
    await expect(canvas.getByRole('tab', { name: 'Sheet1' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('link', { name: 'Download Excel' })).toHaveAttribute('download', 'form26as.csv');
  },
};

/** One tab per worksheet; arrow keys move between them. */
export const MultipleSheets: Story = {
  args: { value: [...imported, ...report, { name: 'Notes', rows: [['Checked by', 'Finance']] }], allowEdit: false },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await spreadsheetGrid(canvasElement);
    const bar = canvas.getByRole('textbox', { name: 'Selected cell value' });
    await userEvent.click(canvas.getByRole('tab', { name: 'Imported data' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Project data' })).toHaveAttribute('aria-selected', 'true');
    await waitFor(() => expect(bar).toHaveValue('Cedar Workspace'));
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('tabpanel', { name: 'Notes' })).toBeInTheDocument();
    await waitFor(() => expect(bar).toHaveValue('Checked by'));
  },
};

/** A file's hyperlinks work as in Excel: clicking "Click here" opens the annex on the linked row. */
export const Links: Story = {
  args: { value: undefined, allowEdit: false, activeCell: 'D3', fileName: 'ledger-recon.xlsx', src: reconWorkbook() },
  play: async ({ canvas, canvasElement }) => {
    const grid = await spreadsheetGrid(canvasElement);
    await expect(canvas.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('link to Annex 1!A3');
    grid.press(['Enter']);
    await waitFor(() => expect(canvas.getByRole('tab', { name: 'Annex 1' })).toHaveAttribute('aria-selected', 'true'));
    await grid.expectCell('A3');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('2026-04-03');
  },
};

/** `activeCell` points at a cell, e.g. the evidence for a result. */
export const WithValue: Story = {
  args: { value: report, activeCell: 'D2', allowEdit: false },
  play: async ({ canvas, canvasElement }) => {
    const grid = await spreadsheetGrid(canvasElement);
    await grid.expectCell('D2');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('DOC-07');
  },
};

/** A blank sheet to fill in: it is invalid until a cell has text. */
export const Required: Story = {
  args: { value: undefined, required: true, label: 'Paste the statement rows' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const grid = await spreadsheetGrid(canvasElement);
    await grid.expectCell('A1');
    const bar = canvas.getByRole('textbox', { name: 'Selected cell value' });
    await userEvent.type(bar, 'Juniper{Enter}');
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: true })));
    grid.press(['Delete']);
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'This field is required.' }] }),
      ),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, canvasElement }) => {
    const { panel } = await spreadsheetGrid(canvasElement);
    await expect(panel).toHaveAttribute('inert');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Download Excel' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ args, canvas, canvasElement }) => {
    const grid = await spreadsheetGrid(canvasElement);
    const bar = canvas.getByRole('textbox', { name: 'Selected cell value' });
    await expect(bar).toHaveAttribute('readonly');
    grid.clickRow(2);
    await waitFor(() => expect(bar).toHaveValue('ROW-07'));
    grid.press(['x', 'Delete']);
    grid.paste('Changed');
    // The cells are drawn on a canvas; the filter lists what they hold.
    grid.openSortAndFilter();
    await waitFor(() => expect(filterValue(document.body, 'ROW-07')).toBeInTheDocument());
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** A file that isn't a spreadsheet says so in the grid; the original can still be downloaded. */
export const LoadError: Story = {
  args: { value: undefined, fileName: 'notes.txt', src: 'data:text/plain,hello' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('alert')).toHaveTextContent('This file type can’t be shown as a spreadsheet.');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Download Excel' })).toBeInTheDocument());
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { activeCell: 'b2' },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Spreadsheet', kind: 'props', path: '/activeCell' }),
    );
  },
};
