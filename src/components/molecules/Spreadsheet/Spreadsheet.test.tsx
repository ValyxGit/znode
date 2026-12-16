import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as XLSX from 'xlsx';
import { describe, expect, it, vi } from 'vitest';
import { Spreadsheet } from './Spreadsheet';
import {
  MAX_FILE_BYTES,
  MAX_ROWS,
  columnLetter,
  detectCsvDelimiter,
  loadWorkbook,
  parseAddress,
  parseClipboard,
  resolveFormat,
  resolveLink,
  tidyRows,
} from './spreadsheetFile';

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
      expect(await screen.findByRole('gridcell', { name: 'Cash' })).toBeInTheDocument();
      expect(screen.queryByRole('alert')).toBeNull();
      expect(fetchFile).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('Escape drops an edit and sends nothing', async () => {
    const onChange = vi.fn();
    render(<Spreadsheet fieldName="sheet" value={[sheet]} allowEdit onChange={onChange} />);
    await userEvent.click(screen.getByRole('gridcell', { name: 'PR-002' }));
    await userEvent.keyboard('{Enter}');
    const editor = screen.getByRole('textbox', { name: 'Edit B2' });
    expect(editor).toHaveValue('PR-002');
    await userEvent.type(editor, 'X{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Edit B2' })).toBeNull();
    expect(screen.getByRole('gridcell', { name: 'PR-002' })).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('edits from the value bar and commits once on Enter', async () => {
    const onChange = vi.fn();
    render(<Spreadsheet fieldName="sheet" value={[sheet]} allowEdit onChange={onChange} />);
    const bar = screen.getByRole('textbox', { name: 'Selected cell value' });
    await userEvent.clear(bar);
    await userEvent.type(bar, 'ROW-08{Enter}');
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
    expect(screen.getByRole('grid')).toHaveFocus();
  });

  it('refuses a paste past the sheet limits', () => {
    const onChange = vi.fn();
    render(<Spreadsheet fieldName="sheet" value={[sheet]} allowEdit onChange={onChange} />);
    const grid = screen.getByRole('grid');
    fireEvent.paste(grid, { clipboardData: { getData: () => Array.from({ length: 600 }, () => 'x').join('\n') } });
    expect(screen.getByRole('alert')).toHaveTextContent('That goes past this sheet’s 500 rows or 50 columns.');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('turns editing off for a file cut at the limit', async () => {
    const big = Array.from({ length: 600 }, (_, index) => `row ${index + 1}`).join('\n');
    render(<Spreadsheet fieldName="sheet" src={csvUrl(big)} fileName="big.csv" allowEdit />);
    await waitFor(() => expect(screen.getByRole('grid')).toHaveAttribute('aria-readonly', 'true'));
    expect(screen.getByText(/Showing the first 500 of more than 500 rows\./)).toBeInTheDocument();
    expect(screen.getByText(/Editing is off for files this large\./)).toBeInTheDocument();
  });

  it('follows a link to another sheet on click, and from the keyboard with Enter', async () => {
    render(<Spreadsheet fieldName="recon" src={reconUrl()} fileName="recon.xlsx" />);
    const [toAnnex] = await screen.findAllByText('Click here');
    expect(screen.getAllByRole('gridcell', { name: 'Click here' })[0]).toHaveAccessibleDescription(
      'Link to Annex 1!A3',
    );

    await userEvent.click(toAnnex);
    expect(screen.getByRole('tab', { name: 'Annex 1' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('A3');
    expect(screen.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('2026-04-03');
    expect(screen.getByRole('grid', { name: 'Annex 1' })).toHaveFocus();

    await userEvent.click(screen.getByRole('tab', { name: 'Summary' }));
    await userEvent.click(screen.getByRole('gridcell', { name: 'Recorded by VG but missed by Vasanth' }));
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(screen.getByRole('tab', { name: 'Annex 1' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('A3');
  });

  it('opens a web link in a new tab and says when a linked sheet is missing', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    try {
      render(<Spreadsheet fieldName="recon" src={reconUrl()} fileName="recon.xlsx" />);
      await userEvent.click(await screen.findByText('Read more'));
      expect(open).toHaveBeenCalledWith('https://example.com/policy', '_blank', 'noopener,noreferrer');

      await userEvent.click(screen.getAllByText('Click here')[1]);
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
    await userEvent.click(await screen.findByText('Go to rows'));
    expect(screen.getByRole('tab', { name: 'Ledger' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('status', { name: 'Selected cell' })).toHaveTextContent(`A${MAX_ROWS}`);
    expect(screen.getByRole('alert')).toHaveTextContent(
      `A${MAX_ROWS + 50} on “Ledger” is past what this preview shows. Download the file to see it.`,
    );
  });

  it('does not follow links when disabled', async () => {
    render(<Spreadsheet fieldName="recon" src={reconUrl()} fileName="recon.xlsx" disabled />);
    await userEvent.click((await screen.findAllByText('Click here'))[0]);
    expect(screen.getByRole('tab', { name: 'Summary' })).toHaveAttribute('aria-selected', 'true');
  });

  it('reports invalid props and renders nothing', () => {
    const onError = vi.fn();
    const { container } = render(<Spreadsheet fieldName="sheet" value={[{ name: '', rows: [] }]} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/value/0/name' }));
    expect(container).toBeEmptyDOMElement();
  });
});
