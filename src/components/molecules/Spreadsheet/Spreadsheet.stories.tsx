import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import * as XLSX from 'xlsx';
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
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('A2');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('ROW-07');
    await userEvent.click(canvas.getByRole('gridcell', { name: 'PR-002' }));
    await userEvent.keyboard('PR-009{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith({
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
    });
    // Enter moved down to the free row under the data.
    await expect(canvas.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('B3');
  },
};

/** Figma "Spreadsheet editor / Report": a read-only preview. In the 547px panel its columns scroll sideways. */
export const Report: Story = {
  parameters: figma('17064-8350'),
  args: { value: report, allowEdit: false, fileName: 'project-data-report.xlsx' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('gridcell', { name: 'PR-002' }));
    await expect(canvas.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('C2');
    await userEvent.keyboard('x{Delete}');
    await expect(canvas.getByRole('gridcell', { name: 'PR-002' })).toBeInTheDocument();
    await expect(args.onChange).not.toHaveBeenCalled();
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
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('gridcell', { name: 'Juniper Studio' })).toBeInTheDocument();
    // Quoted commas stay in the cell; the delimiter comes from the header line.
    await expect(canvas.getByRole('gridcell', { name: '18,000.00' })).toBeInTheDocument();
    await expect(canvas.getByRole('tab', { name: 'Sheet1' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('link', { name: 'Download Excel' })).toHaveAttribute('download', 'form26as.csv');
  },
};

/** One tab per worksheet; arrow keys move between them. */
export const MultipleSheets: Story = {
  args: { value: [...imported, ...report, { name: 'Notes', rows: [['Checked by', 'Finance']] }], allowEdit: false },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Imported data' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Project data' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('gridcell', { name: 'Cedar Workspace' })).toBeInTheDocument();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('grid', { name: 'Notes' })).toBeInTheDocument();
  },
};

/** A file's hyperlinks work as in Excel: clicking "Click here" opens the annex on the linked row. */
export const Links: Story = {
  args: { value: undefined, allowEdit: false, fileName: 'ledger-recon.xlsx', src: reconWorkbook() },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByText('Click here'));
    await expect(canvas.getByRole('tab', { name: 'Annex 1' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('A3');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('2026-04-03');
  },
};

/** A range copied from Excel pastes from the selected cell, growing the sheet. */
export const Paste: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('gridcell', { name: 'ROW-07' }));
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.paste('ROW-08\tPR-003\t2026-11-15\t4\nROW-09\tPR-004\t2026-11-16\t7');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: [
          {
            name: 'Imported data',
            rows: [
              ['id', 'reference', 'date', 'quantity'],
              ['ROW-07', 'PR-002', '2026-11-14', '12'],
              ['ROW-08', 'PR-003', '2026-11-15', '4'],
              ['ROW-09', 'PR-004', '2026-11-16', '7'],
            ],
          },
        ],
        trigger: 'commit',
      }),
    );
  },
};

/** `activeCell` points at a cell, e.g. the evidence for a result. */
export const WithValue: Story = {
  args: { value: report, activeCell: 'D2', allowEdit: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('D2');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('DOC-07');
    await expect(canvas.getByRole('gridcell', { name: 'DOC-07' })).toHaveAttribute('aria-selected', 'true');
  },
};

/** A blank sheet to fill in: it is invalid until a cell has text. */
export const Required: Story = {
  args: { value: undefined, required: true, label: 'Paste the statement rows' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getAllByRole('gridcell')[0]);
    await userEvent.keyboard('Juniper{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: true }));
    await userEvent.keyboard('{ArrowUp}{Delete}');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'This field is required.' }] }),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid')).toHaveAttribute('tabindex', '-1');
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Download Excel' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.dblClick(canvas.getByRole('gridcell', { name: 'PR-002' }));
    await expect(canvas.queryByRole('textbox', { name: /^Edit/ })).toBeNull();
    await expect(canvas.getByRole('textbox', { name: 'Selected cell value' })).toHaveAttribute('readonly');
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
