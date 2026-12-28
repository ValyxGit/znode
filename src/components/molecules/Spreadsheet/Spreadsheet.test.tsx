import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as XLSX from 'xlsx';
import { describe, expect, it, vi } from 'vitest';
import { resolveFormat } from '@/lib/spreadsheetFormat';
import { Spreadsheet } from './Spreadsheet';
import { rowsThatFit } from './gridSizes';
import { amountOf, sortKeys } from './sortKeys';
import {
  MAX_FILE_BYTES,
  MAX_ROWS,
  columnLetter,
  detectCsvDelimiter,
  loadWorkbook,
  parseAddress,
  parseClipboard,
  resolveLink,
  tidyRows,
} from './spreadsheetFile';
import type { Grid, GridOptions } from './univerGrid';

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function xlsxUrl(sheets: Record<string, XLSX.WorkSheet>) {
  const book = XLSX.utils.book_new();
  for (const [name, sheet] of Object.entries(sheets)) XLSX.utils.book_append_sheet(book, sheet, name);
  return `data:${XLSX_MIME};base64,${XLSX.write(book, { type: 'base64', bookType: 'xlsx' })}`;
}

const csvUrl = (text: string) => `data:text/csv;charset=utf-8,${encodeURIComponent(text)}`;

/** A sheet whose cells link where `links` says, e.g. { B2: "#'Annex 1'!A3" }. */
function linkedSheet(rows: string[][], links: Record<string, string>) {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  for (const [address, Target] of Object.entries(links)) sheet[address].l = { Target };
  return sheet;
}

/** A summary like the ledger recon's, whose "Go to rows" cells open the annexes. */
function reconUrl() {
  return xlsxUrl({
    Summary: linkedSheet(
      [
        ['Particular', 'Go to rows'],
        ['Recorded by VG but missed by Vasanth', 'Click here'],
        ['Policy', 'Read more'],
        ['Old tab', 'Click here'],
      ],
      { B2: "#'Annex 1'!A3", B3: 'https://example.com/policy', B4: "#'Deleted'!A1" },
    ),
    'Annex 1': XLSX.utils.aoa_to_sheet([
      ['Date', 'Amount'],
      ['2026-04-02', '100'],
      ['2026-04-03', '250'],
    ]),
  });
}

const sheet = {
  name: 'Imported data',
  rows: [
    ['id', 'reference'],
    ['ROW-07', 'PR-002'],
  ],
};

describe('spreadsheet helpers', () => {
  it('names columns and reads addresses', () => {
    expect([0, 25, 26, 51, 701, 702].map(columnLetter)).toEqual(['A', 'Z', 'AA', 'AZ', 'ZZ', 'AAA']);
    expect(parseAddress('B4')).toEqual({ row: 3, column: 1 });
    expect(parseAddress('AA10')).toEqual({ row: 9, column: 26 });
    expect(parseAddress('A0')).toBeNull();
  });

  it('takes the CSV delimiter from the header line only', () => {
    expect(detectCsvDelimiter('a;b;c\n1;2;3')).toBe(';');
    expect(detectCsvDelimiter('note\n"a;b"')).toBe(',');
    expect(detectCsvDelimiter('"x,y";z\n1;2')).toBe(';');
  });

  it('tells the format from the prop, the file name, then the MIME type', () => {
    expect(resolveFormat({ format: 'csv', fileName: 'a.xlsx' })).toBe('csv');
    expect(resolveFormat({ fileName: 'Data.XLS' })).toBe('xls');
    expect(resolveFormat({ fileName: 'download', mimeType: `${XLSX_MIME}; charset=binary` })).toBe('xlsx');
    expect(resolveFormat({ fileName: 'notes.txt', mimeType: 'text/plain' })).toBeNull();
  });

  it('squares rows and drops trailing blanks', () => {
    expect(tidyRows([['a', '', ''], ['b', 'c'], ['', ' '], []])).toEqual([
      ['a', ''],
      ['b', 'c'],
    ]);
    expect(tidyRows([['', '']])).toEqual([]);
  });

  it('reads where a hyperlink goes', () => {
    expect(resolveLink("#'Annex 1'!A1")).toEqual({ kind: 'cell', sheet: 'Annex 1', row: 0, column: 0 });
    expect(resolveLink('#Matched!$B$4:$C$9')).toEqual({ kind: 'cell', sheet: 'Matched', row: 3, column: 1 });
    expect(resolveLink("#'VG''s ledger'!a3019")).toEqual({ kind: 'cell', sheet: "VG's ledger", row: 3018, column: 0 });
    expect(resolveLink('#C7')).toEqual({ kind: 'cell', sheet: null, row: 6, column: 2 });
    expect(resolveLink("#'Annex 2'!B:B")).toEqual({ kind: 'cell', sheet: 'Annex 2', row: 0, column: 0 });
    expect(resolveLink('https://example.com/a')).toEqual({ kind: 'url', href: 'https://example.com/a' });
    expect(resolveLink('mailto:ops@example.com')).toEqual({ kind: 'url', href: 'mailto:ops@example.com' });
    expect(resolveLink('#TotalsName')).toBeNull();
    expect(resolveLink('javascript:alert(1)')).toBeNull();
    expect(resolveLink('other.xlsx#Sheet1!A1')).toBeNull();
  });

  it('splits a copied range into cells', () => {
    expect(parseClipboard('a\tb\r\nc\td\r\n')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });
});

describe('loadWorkbook', () => {
  it('reads every sheet of an xlsx, keeping addresses from A1', async () => {
    const offset = XLSX.utils.aoa_to_sheet([['Total', 42]], { origin: 'B3' });
    const sheets = await loadWorkbook(xlsxUrl({ Summary: offset, Notes: XLSX.utils.aoa_to_sheet([['ok']]) }), {});
    expect(sheets.map((item) => item.name)).toEqual(['Summary', 'Notes']);
    expect(sheets[0].rows).toEqual([
      ['', '', ''],
      ['', '', ''],
      ['', 'Total', '42'],
    ]);
    expect(sheets[0].truncated).toBe(false);
  });

  it(`stops at ${MAX_ROWS} rows and says how many there are`, async () => {
    const rows = Array.from({ length: 600 }, (_, index) => [`row ${index + 1}`]);
    const [big] = await loadWorkbook(xlsxUrl({ Big: XLSX.utils.aoa_to_sheet(rows) }), {});
    expect(big.rows).toHaveLength(MAX_ROWS);
    expect(big.truncated).toBe(true);
    expect(big.totalRows).toBe(600);
  });

  it('keeps each cell’s hyperlink', async () => {
    const [summary, annex] = await loadWorkbook(reconUrl(), {});
    expect(summary.links).toEqual({ B2: "#'Annex 1'!A3", B3: 'https://example.com/policy', B4: "#'Deleted'!A1" });
    expect(annex.links).toBeUndefined();
  });

  it('keeps CSV text verbatim', async () => {
    const [csv] = await loadWorkbook(csvUrl('code;amount\n007;1,5\n'), { fileName: 'a.csv' });
    expect(csv.rows).toEqual([
      ['code', 'amount'],
      ['007', '1,5'],
    ]);
  });

  it('refuses a file that is not a spreadsheet', async () => {
    await expect(loadWorkbook('data:text/plain,hi', { fileName: 'a.txt' })).rejects.toThrow(
      'This file type can’t be shown as a spreadsheet.',
    );
  });

  it.each([
    [400, 'This file isn’t available.'],
    [401, 'Your session has expired. Sign in again to see this file.'],
    [403, 'You don’t have access to this file.'],
    [404, 'This file is no longer available.'],
    [413, 'This file is too large to show.'],
    [429, 'Too many requests. Try again in a minute.'],
    [500, 'The server couldn’t send this file. Try again.'],
    [503, 'The server couldn’t send this file. Try again.'],
    [418, 'Could not load this file.'],
  ])('says why when the server answers %i', async (status, message) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status })),
    );
    try {
      await expect(loadWorkbook('https://files.example/a.csv', { fileName: 'a.csv' })).rejects.toThrow(message);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('does not download a file the server says is over 15 MB', async () => {
    const body = new ReadableStream<Uint8Array>({ pull: () => {} });
    const response = new Response(body, {
      headers: { 'Content-Type': 'text/csv', 'Content-Length': String(MAX_FILE_BYTES + 1) },
    });
    const cancel = vi.spyOn(body, 'cancel');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response),
    );
    try {
      await expect(loadWorkbook('https://files.example/a.csv', { fileName: 'a.csv' })).rejects.toThrow(
        'This file is too large to show.',
      );
      expect(cancel).toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('refuses a file over 15 MB when the server does not say its size', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(new Uint8Array(MAX_FILE_BYTES + 1), { headers: { 'Content-Type': 'text/csv' } })),
    );
    try {
      await expect(loadWorkbook('https://files.example/a.csv', { fileName: 'a.csv' })).rejects.toThrow(
        'This file is too large to show.',
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reads a file of exactly 15 MB', async () => {
    const line = 'a,b\n';
    const text = line.repeat(Math.floor(MAX_FILE_BYTES / line.length));
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(text, { headers: { 'Content-Type': 'text/csv' } })),
    );
    try {
      const [sheet] = await loadWorkbook('https://files.example/a.csv', { fileName: 'a.csv' });
      expect(sheet.truncated).toBe(true);
      expect(sheet.rows[0]).toEqual(['a', 'b']);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('refuses a web page served in place of the file, even for a .csv name', async () => {
    const page = '<!doctype html><title>Sign in</title>';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(page, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } })),
    );
    try {
      await expect(loadWorkbook('https://files.example/a.csv', { fileName: 'a.csv' })).rejects.toThrow(
        'The link opened a web page, not the file. Sign in again or try later.',
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('sort keys', () => {
  it('reads amounts, whatever their marks', () => {
    expect(['1,18,000.00', '₹9,500', '(2,000.50)', '-780', '18%', '42 Cr', '.5'].map(amountOf)).toEqual([
      118000, 9500, -2000.5, -780, 0.18, 42, 0.5,
    ]);
    expect(['', 'INV-1042', '12-04', '1,2,3', '₹', '1234567890123456'].map(amountOf)).toEqual(Array(6).fill(null));
  });

  it('reads dates day first, or month first when the column shows it', () => {
    const columnOf = (...cells: string[]) => sortKeys([['Date'], ...cells.map((cell) => [cell])]).map(([key]) => key);
    const [, april, march, named] = columnOf('02/04/2026', '18/03/2026', '02-Apr-26');
    expect(april).toBe(named);
    expect(april! > march!).toBe(true);
    const [, february] = columnOf('02/04/2026', '02/18/2026');
    expect(february).toBe(april! - 57);
    expect(columnOf('31/02/2026', '2026-04-02')).toEqual([null, null, null]);
  });
});

/**
 * jsdom has no canvas, so Univer is replaced: the tests read what the grid was given and act as it would. The real
 * grid (clicks, keys, sorting, filtering, pasting) is tested in the stories, in a browser.
 */
const fake = vi.hoisted(() => ({ options: null as never as GridOptions, open: vi.fn() }));
vi.mock('./univerGrid', () => ({
  createGrid: (_: HTMLElement, options: GridOptions): Grid => {
    fake.options = options;
    queueMicrotask(options.onReady);
    return {
      open: fake.open,
      setCell: ({ row, column }, text) => {
        const rows = options.sheets[options.sheetIndex].rows.map((cells) => [...cells]);
        rows[row][column] = text;
        options.onEdit(options.sheetIndex, rows);
      },
      setWidths: () => {},
      clearPicked: () => options.onPick(options.sheetIndex, []),
      setDark: () => {},
      focus: () => {},
      dispose: () => {},
    };
  },
}));

/** Waits until the grid is drawn, and returns what it was given. */
async function drawnGrid() {
  await waitFor(() => expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-busy', 'false'));
  return fake.options;
}

describe('Spreadsheet', () => {
  it('shows why a file did not load, keeps its download, and tries again', async () => {
    const fetchFile = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(new Response('Account\nCash\n', { headers: { 'Content-Type': 'text/csv' } }));
    vi.stubGlobal('fetch', fetchFile);
    try {
      render(<Spreadsheet fieldName="sheet" src="https://files.example/ledger.csv" fileName="ledger.csv" />);

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent('Couldn’t show this spreadsheet');
      expect(alert).toHaveTextContent('The server couldn’t send this file. Try again.');
      expect(screen.getByRole('link', { name: 'Download Excel' })).toHaveAttribute(
        'href',
        'https://files.example/ledger.csv',
      );

      await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
      expect((await drawnGrid()).sheets[0].rows).toEqual([['Account'], ['Cash']]);
      expect(screen.queryByRole('alert')).toBeNull();
      expect(fetchFile).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('Escape drops an edit and sends nothing', async () => {
    const onChange = vi.fn();
    render(<Spreadsheet fieldName="sheet" value={[sheet]} allowEdit onChange={onChange} />);
    await drawnGrid();
    const bar = screen.getByRole('textbox', { name: 'Selected cell value' });
    await userEvent.type(bar, 'X{Escape}');
    expect(bar).toHaveValue('ROW-07');
    fireEvent.blur(bar);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('edits from the value bar and commits once on Enter', async () => {
    const onChange = vi.fn();
    render(<Spreadsheet fieldName="sheet" value={[sheet]} allowEdit onChange={onChange} />);
    await drawnGrid();
    const bar = screen.getByRole('textbox', { name: 'Selected cell value' });
    await userEvent.clear(bar);
    await userEvent.type(bar, 'ROW-08{Enter}');
    fireEvent.blur(bar);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: [
          {
            name: 'Imported data',
            rows: [
              ['id', 'reference'],
              ['ROW-08', 'PR-002'],
            ],
          },
        ],
      }),
    );
  });

  it('sends the ticked rows with the numbers and text they have in the file', async () => {
    const onChange = vi.fn();
    const rows = [...sheet.rows, ['ROW-08', 'PR-003'], ['ROW-09', 'PR-004']];
    render(
      <Spreadsheet
        fieldName="sheet"
        value={[{ name: 'Data', rows, selectedRows: [{ row: 2, cells: rows[1] }] }]}
        allowSelectRows
        required
        onChange={onChange}
      />,
    );
    const grid = await drawnGrid();
    expect(grid).toMatchObject({ pickRows: true, sortAndFilter: true, editable: false });
    expect(grid.sheets[0].picked).toEqual([1]);
    expect(screen.getByText('1 row selected')).toBeInTheDocument();

    act(() => grid.onPick(0, [1, 3]));
    expect(screen.getByText('2 rows selected')).toBeInTheDocument();
    expect(onChange.mock.lastCall![0]).toMatchObject({
      valid: true,
      value: [
        {
          name: 'Data',
          rows,
          selectedRows: [
            { row: 2, cells: ['ROW-07', 'PR-002'] },
            { row: 4, cells: ['ROW-09', 'PR-004'] },
          ],
        },
      ],
    });

    await userEvent.click(screen.getByRole('button', { name: /^Clear/ }));
    const cleared = onChange.mock.lastCall![0];
    expect(cleared).toMatchObject({ valid: false, issues: [{ path: '/', message: 'Select at least one row.' }] });
    expect(cleared.value[0]).not.toHaveProperty('selectedRows');
  });

  it('turns sorting, filtering and ticking off where they do not apply', async () => {
    const props = { fieldName: 'sheet', value: [sheet], allowSelectRows: true };
    const { unmount } = render(<Spreadsheet {...props} allowEdit />);
    expect(await drawnGrid()).toMatchObject({ editable: true, sortAndFilter: false });
    unmount();
    const readOnly = render(<Spreadsheet {...props} readOnly />);
    expect(await drawnGrid()).toMatchObject({ editable: false, sortAndFilter: true, pickRows: false });
    readOnly.unmount();
    render(<Spreadsheet {...props} allowSortAndFilter={false} />);
    expect(await drawnGrid()).toMatchObject({ sortAndFilter: false, pickRows: true });
  });

  it('says when a paste goes past the sheet limits', async () => {
    const onChange = vi.fn();
    render(<Spreadsheet fieldName="sheet" value={[sheet]} allowEdit onChange={onChange} />);
    const grid = await drawnGrid();
    act(() => grid.onTooLarge());
    expect(screen.getByRole('alert')).toHaveTextContent('That goes past this sheet’s 500 rows or 50 columns.');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('turns editing off for a file cut at the limit', async () => {
    const big = Array.from({ length: 600 }, (_, index) => `row ${index + 1}`).join('\n');
    render(<Spreadsheet fieldName="sheet" src={csvUrl(big)} fileName="big.csv" allowEdit />);
    await screen.findByText(/Showing the first 500 of more than 500 rows\./);
    expect(await drawnGrid()).toMatchObject({ editable: false });
    expect(screen.getByText(/Editing is off for files this large\./)).toBeInTheDocument();
  });

  it('follows a link to another sheet', async () => {
    render(<Spreadsheet fieldName="recon" src={reconUrl()} fileName="recon.xlsx" />);
    await screen.findByRole('tab', { name: 'Summary' });
    const grid = await drawnGrid();
    const linked = { row: 1, column: 1 };
    expect(grid.sheets[0].isLink(linked)).toBe(true);
    expect(grid.sheets[0].isLink({ row: 1, column: 0 })).toBe(false);
    act(() => grid.onActive(linked));
    expect(screen.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('link to Annex 1!A3');

    act(() => grid.onCellClick(linked));
    expect(screen.getByRole('tab', { name: 'Annex 1' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('A3');
    expect(screen.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('2026-04-03');
    expect(fake.open).toHaveBeenLastCalledWith(1, { row: 2, column: 0 });
  });

  it('opens a web link in a new tab and says when a linked sheet is missing', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    try {
      render(<Spreadsheet fieldName="recon" src={reconUrl()} fileName="recon.xlsx" />);
      await screen.findByRole('tab', { name: 'Summary' });
      const grid = await drawnGrid();
      act(() => grid.onCellClick({ row: 2, column: 1 }));
      expect(open).toHaveBeenCalledWith('https://example.com/policy', '_blank', 'noopener,noreferrer');

      act(() => grid.onCellClick({ row: 3, column: 1 }));
      expect(screen.getByRole('alert')).toHaveTextContent(
        'This link goes to the sheet “Deleted”, which isn’t in this file.',
      );
      expect(screen.getByRole('tab', { name: 'Summary' })).toHaveAttribute('aria-selected', 'true');
    } finally {
      open.mockRestore();
    }
  });

  it('says when a link goes past the rows a large file shows', async () => {
    const rows = Array.from({ length: MAX_ROWS + 100 }, (_, index) => [`row ${index + 1}`]);
    const url = xlsxUrl({
      Summary: linkedSheet([['Go to rows']], { A1: `#Ledger!A${MAX_ROWS + 50}` }),
      Ledger: XLSX.utils.aoa_to_sheet(rows),
    });
    render(<Spreadsheet fieldName="recon" src={url} fileName="recon.xlsx" />);
    await screen.findByRole('tab', { name: 'Summary' });
    const grid = await drawnGrid();
    act(() => grid.onCellClick({ row: 0, column: 0 }));
    expect(screen.getByRole('tab', { name: 'Ledger' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('status', { name: 'Selected cell' })).toHaveTextContent(`A${MAX_ROWS}`);
    expect(screen.getByRole('alert')).toHaveTextContent(
      `A${MAX_ROWS + 50} on “Ledger” is past what this preview shows. Download the file to see it.`,
    );
  });

  it('does not follow links when disabled', async () => {
    render(<Spreadsheet fieldName="recon" src={reconUrl()} fileName="recon.xlsx" disabled />);
    await screen.findByRole('tab', { name: 'Summary' });
    const grid = await drawnGrid();
    act(() => grid.onCellClick({ row: 1, column: 1 }));
    expect(screen.getByRole('tab', { name: 'Summary' })).toHaveAttribute('aria-selected', 'true');
  });

  it('fills a panel with rows', () => {
    expect(rowsThatFit(0)).toBe(5);
    expect(rowsThatFit(664)).toBe(14);
    expect(rowsThatFit(5000)).toBe(40);
  });

  it('reports invalid props and renders nothing', () => {
    const onError = vi.fn();
    const { container } = render(<Spreadsheet fieldName="sheet" value={[{ name: '', rows: [] }]} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/value/0/name' }));
    expect(container).toBeEmptyDOMElement();
  });
});
