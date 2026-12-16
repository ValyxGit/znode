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

const projects = [
  {
    name: 'Project data',
    rows: [
      ['Project', 'Reference', 'Date', 'Amount', 'Status'],
      ['Juniper Studio', 'PR-010', '04/10/2026', '18,000.00', 'Matched'],
      ['Cedar Workspace', 'PR-002', '11/10/2026', '9,500.00', 'Missing'],
      ['Aspen Labs', 'PR-007', '28/09/2026', '12,250.00', 'Matched'],
      ['Birch Partners', 'PR-004', '', '(1,200.00)', 'Review'],
    ],
  },
];

/** A read-only sheet sorts by a column from its first-row button: ascending, descending, then the file's order. */
export const Sorting: Story = {
  args: { value: projects, allowEdit: false, fileName: 'project-data.xlsx' },
  play: async ({ args, canvas, userEvent }) => {
    const firstColumn = () =>
      canvas
        .getAllByRole('row')
        .slice(2, 6)
        .map((row) => row.querySelector('[role="gridcell"]')?.textContent);
    await userEvent.click(canvas.getByRole('button', { name: 'Sort by Amount, ascending' }));
    await expect(firstColumn()).toEqual(['Birch Partners', 'Cedar Workspace', 'Aspen Labs', 'Juniper Studio']);
    await userEvent.click(canvas.getByRole('button', { name: 'Sort by Date, ascending' }));
    // Dates sort by date, and a blank date goes last.
    await expect(firstColumn()).toEqual(['Aspen Labs', 'Juniper Studio', 'Cedar Workspace', 'Birch Partners']);
    // Row numbers and the address stay the file's.
    await userEvent.click(canvas.getByRole('gridcell', { name: 'Aspen Labs' }));
    await expect(canvas.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('A4');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

// A 100,000-row statement, as a host would pass an attachment it fetched: an object URL.
const statementRows = 100_000;
const statementUrl = URL.createObjectURL(
  new Blob(
    [
      [
        'Reference,Counterparty,Date,Amount,Status',
        ...Array.from({ length: statementRows }, (_, index) => {
          const day = String((index % 28) + 1).padStart(2, '0');
          const month = String((index % 12) + 1).padStart(2, '0');
          const amount = (((index * 7919) % 1_000_000) / 100).toFixed(2);
          return `TXN-${statementRows - index},Vendor ${index % 977},${day}/${month}/2026,${amount},${index % 3 ? 'Matched' : 'Open'}`;
        }),
      ].join('\n'),
    ],
    { type: 'text/csv' },
  ),
);

/**
 * A 100,000-row file: read in a worker, drawn a screenful at a time, and sorted in a worker, so the page
 * stays responsive. CSV files are read up to 500,000 rows and 3 million cells.
 */
export const LargeFile: Story = {
  args: { value: undefined, allowEdit: false, src: statementUrl, fileName: 'statement.csv' },
  play: async ({ canvas, userEvent }) => {
    const grid = await canvas.findByRole('grid', {}, { timeout: 15_000 });
    await expect(grid).toHaveAttribute('aria-rowcount', String(statementRows + 2));
    await expect(canvas.getAllByRole('row').length).toBeLessThan(40);
    await userEvent.click(canvas.getByRole('button', { name: 'Sort by Reference, ascending' }));
    await waitFor(() => expect(canvas.getByRole('gridcell', { name: 'TXN-1' })).toBeInTheDocument(), {
      timeout: 10_000,
    });
    // TXN-1 is the file's last row.
    await expect(canvas.getAllByRole('rowheader')[1]).toHaveTextContent(String(statementRows + 1));
    await userEvent.click(canvas.getByRole('button', { name: 'Sort by Amount, ascending' }));
    await waitFor(() => expect(canvas.getAllByRole('row')[2]).toHaveTextContent('0.00'), { timeout: 10_000 });
  },
};

// A 50,000-row ledger workbook with a shared-strings table, compressed, as Excel saves one.
const ledgerRows = 50_000;
const ledgerUrl = (() => {
  const book = XLSX.utils.book_new();
  const rows = [
    ['Reference', 'Narration', 'Date', 'Amount'],
    ...Array.from({ length: ledgerRows }, (_, index) => [
      `TXN-${ledgerRows - index}`,
      `NEFT/${index % 4_999}/Vendor ${index % 977} ₹`,
      new Date(Date.UTC(2026, index % 12, (index % 28) + 1)),
      ((index * 7919) % 1_000_000) / 100,
    ]),
  ];
  XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(rows, { cellDates: true }), 'Ledger');
  const bytes = XLSX.write(book, { type: 'array', bookType: 'xlsx', bookSST: true, compression: true }) as ArrayBuffer;
  return URL.createObjectURL(
    new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
  );
})();

/**
 * A 50,000-row .xlsx workbook. Before SheetJS reads it, the worker inflates each sheet with the browser's own
 * decompression and cuts it at the rows that will be shown, so memory follows what is shown, not the file.
 */
export const LargeWorkbook: Story = {
  args: { value: undefined, allowEdit: false, src: ledgerUrl, fileName: 'ledger.xlsx' },
  play: async ({ canvas, userEvent }) => {
    const grid = await canvas.findByRole('grid', {}, { timeout: 15_000 });
    await expect(grid).toHaveAttribute('aria-rowcount', String(ledgerRows + 2));
    await expect(canvas.getAllByRole('row').length).toBeLessThan(40);
    await expect(canvas.getByRole('gridcell', { name: 'NEFT/0/Vendor 0 ₹' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Sort by Reference, ascending' }));
    await waitFor(() => expect(canvas.getByRole('gridcell', { name: 'TXN-1' })).toBeInTheDocument(), {
      timeout: 10_000,
    });
    // TXN-1 is the file's last row.
    await expect(canvas.getAllByRole('rowheader')[1]).toHaveTextContent(String(ledgerRows + 1));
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
    // SheetJS reads the file in a worker, which can take over a second while the whole suite runs.
    await expect(
      await canvas.findByRole('gridcell', { name: 'Juniper Studio' }, { timeout: 10_000 }),
    ).toBeInTheDocument();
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
