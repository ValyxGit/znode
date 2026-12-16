import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as XLSX from 'xlsx';
import { describe, expect, it, vi } from 'vitest';
import { packedCells, rowCells, toRows } from './sheetCells';
import { Spreadsheet } from './Spreadsheet';
import {
  MAX_EDIT_ROWS,
  columnLetter,
  detectCsvDelimiter,
  loadWorkbook,
  parseAddress,
  parseClipboard,
  resolveFormat,
  tidyRows,
} from './spreadsheetFile';
import { oleWorkbook } from './spreadsheetOle';
import {
  TOO_LARGE,
  cutMarkup,
  decodeText,
  packCsv,
  packSheet,
  readWorkbook,
  scanCsv,
  type ReadSheet,
} from './spreadsheetRead';
import { rewriteSheet, sharedStrings, writeZip, zipEntries } from './spreadsheetZip';
import { sortColumnOrder, textNumber, type SortDirection } from './spreadsheetSort';

// Pass-through, so one test can hand the grid a file that was cut at the limits.
vi.mock('./spreadsheetFile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./spreadsheetFile')>();
  return { ...actual, loadWorkbook: vi.fn(actual.loadWorkbook) };
});

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function xlsxUrl(sheets: Record<string, XLSX.WorkSheet>) {
  const book = XLSX.utils.book_new();
  for (const [name, sheet] of Object.entries(sheets)) XLSX.utils.book_append_sheet(book, sheet, name);
  return `data:${XLSX_MIME};base64,${XLSX.write(book, { type: 'base64', bookType: 'xlsx' })}`;
}

const csvUrl = (text: string) => `data:text/csv;charset=utf-8,${encodeURIComponent(text)}`;

function bookBytes(sheets: Record<string, XLSX.WorkSheet>, options: XLSX.WritingOptions = {}) {
  const book = XLSX.utils.book_new();
  for (const [name, sheet] of Object.entries(sheets)) XLSX.utils.book_append_sheet(book, sheet, name);
  return new Uint8Array(XLSX.write(book, { type: 'array', bookType: 'xlsx', ...options }) as ArrayBuffer);
}

const xlsxBytes = (sheets: Record<string, XLSX.WorkSheet>) => bookBytes(sheets);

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

  it('splits a copied range into cells', () => {
    expect(parseClipboard('a\tb\r\nc\td\r\n')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });
});

describe('sortColumnOrder', () => {
  const sortedOrder = (cells: string[], direction: SortDirection = 'ascending') => [
    ...sortColumnOrder(rowCells([['heading'], ...cells.map((cell) => [cell])]).sortColumn(0), direction),
  ];
  const sorted = (cells: string[], direction: SortDirection = 'ascending') =>
    sortedOrder(cells, direction).map((row) => cells[row - 1]);

  it('reads formatted numbers', () => {
    expect(['₹ 18,000.00', '(1,200)', '-4.5%', '1,00,000', '.5', '+7'].map(textNumber)).toEqual([
      18000, -1200, -4.5, 100000, 0.5, 7,
    ]);
    expect(['1,5', 'PR-002', '12.10.2026', ''].map(textNumber)).toEqual([null, null, null, null]);
  });

  it('sorts numbers by value, before text, with blanks last both ways', () => {
    expect(sorted(['9,500.00', '', 'pending', '18,000.00', '(200)', '999'])).toEqual([
      '(200)',
      '999',
      '9,500.00',
      '18,000.00',
      'pending',
      '',
    ]);
    expect(sorted(['9,500.00', '', 'pending', '18,000.00'], 'descending')).toEqual([
      'pending',
      '18,000.00',
      '9,500.00',
      '',
    ]);
  });

  it('sorts text naturally, ignoring case, and keeps ties in file order both ways', () => {
    expect(sortedOrder(['b', 'A10', 'a2', 'B', 'a02'])).toEqual([3, 5, 2, 1, 4]);
    expect(sortedOrder(['b', 'A10', 'a2', 'B', 'a02'], 'descending')).toEqual([1, 4, 2, 3, 5]);
    // Accented text goes through the collator, which still ignores case.
    expect(sorted(['Été', 'étang', 'Zèbre', 'avion'])).toEqual(['avion', 'étang', 'Été', 'Zèbre']);
  });

  it('sorts dates by date, day first unless the column says otherwise', () => {
    expect(sorted(['05/11/2026', '14/10/2026', '01/12/2025'])).toEqual(['01/12/2025', '14/10/2026', '05/11/2026']);
    expect(sorted(['11/05/2026', '10/14/2026', '12/01/2025'])).toEqual(['12/01/2025', '10/14/2026', '11/05/2026']);
    expect(sorted(['14-Nov-2026', '2 Mar 2027', '30-Dec-25'])).toEqual(['30-Dec-25', '14-Nov-2026', '2 Mar 2027']);
  });

  it('sorts account numbers longer than 15 digits exactly', () => {
    expect(textNumber('123456789012345678')).toBeNull();
    expect(sorted(['123456789012345679', '99', '123456789012345678', '1234567890123456789'])).toEqual([
      '99',
      '123456789012345678',
      '123456789012345679',
      '1234567890123456789',
    ]);
  });

  it('sorts dates with times, named months and ISO dates', () => {
    expect(sorted(['14/11/2026 10:30', '14/11/2026 09:15', '13/11/2026 11:00 PM'])).toEqual([
      '13/11/2026 11:00 PM',
      '14/11/2026 09:15',
      '14/11/2026 10:30',
    ]);
    expect(sorted(['Nov 14, 2026', 'March 2nd 2026', 'Dec 1 2025'])).toEqual([
      'Dec 1 2025',
      'March 2nd 2026',
      'Nov 14, 2026',
    ]);
    expect(sorted(['2026-11-14', '2026-02-03T10:00:00Z', '2025-12-31'])).toEqual([
      '2025-12-31',
      '2026-02-03T10:00:00Z',
      '2026-11-14',
    ]);
    // Not a calendar date: text.
    expect(sorted(['31/02/2026', '01/01/2026'])).toEqual(['01/01/2026', '31/02/2026']);
  });

  it('sorts plain ASCII text in exactly the collator’s order', () => {
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
    let seed = 7;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const alphabet = ' !"#$%&()*+,-./:;<=>?@[]^_`{|}~aAbBzZ0123456789';
    for (let round = 0; round < 40; round += 1) {
      const texts = Array.from({ length: 60 }, () =>
        Array.from({ length: 1 + Math.floor(random() * 6) }, () => alphabet[Math.floor(random() * alphabet.length)])
          .join('')
          .trim(),
      ).filter((text) => text && textNumber(text) === null);
      const expected = texts
        .map((text, index) => ({ text, index }))
        .sort((a, b) => collator.compare(a.text, b.text) || a.index - b.index)
        .map(({ text }) => text);
      expect(sorted(texts)).toEqual(expected);
    }
  });

  it('prefers the file’s own values to the formatted text', () => {
    // "11/14/26" and "2/3/26" as text would sort the other way round.
    const offsets = Uint32Array.from([0, 4, 12, 18]);
    const keys = Float64Array.from([NaN, Date.UTC(2026, 10, 14), Date.UTC(2026, 1, 3)]);
    const cells = packedCells({ rowCount: 3, columnCount: 1, text: 'Date11/14/262/3/26', offsets, keys });
    expect([...sortColumnOrder(cells.sortColumn(0), 'ascending')]).toEqual([2, 1]);
  });

  it('sorts 200,000 rows of distinct text quickly', () => {
    const rows = [['Reference'], ...Array.from({ length: 200_000 }, (_, index) => [`INV-${(index * 7919) % 200_000}`])];
    const column = rowCells(rows).sortColumn(0);
    const started = performance.now();
    const order = sortColumnOrder(column, 'ascending');
    expect(performance.now() - started).toBeLessThan(2_000);
    expect([rows[order[0]][0], rows[order[1]][0], rows[order[199_999]][0]]).toEqual(['INV-0', 'INV-1', 'INV-199999']);
  });
});

describe('readWorkbook', () => {
  const limits = { rows: 100, columns: 10, cells: 50, characters: 1_000_000 };
  const column = (count: number, label: string) =>
    Array.from({ length: count }, (_, index) => [`${label} ${index + 1}`, String(index + 1)]);
  const csv = async (text: string, overrides: Partial<typeof limits> = {}) =>
    (await readWorkbook(XLSX, new TextEncoder().encode(text), 'csv', { ...limits, ...overrides }))[0];

  it('reads every sheet up to one row count that fits the cell budget', async () => {
    const bytes = xlsxBytes({
      First: XLSX.utils.aoa_to_sheet(column(30, 'a')),
      Second: XLSX.utils.aoa_to_sheet(column(5, 'b')),
    });
    // 20 rows × 2 + 5 rows × 2 = 50 cells.
    const [first, second] = await readWorkbook(XLSX, bytes, 'xlsx', limits);
    expect(first).toMatchObject({ totalRows: 30, rowsCut: true, columnsCut: false });
    expect(first.cells.rowCount).toBe(20);
    expect(second).toMatchObject({ totalRows: 5, rowsCut: false });
  });

  it('says columns were cut, and keeps number values for sorting', async () => {
    const bytes = xlsxBytes({
      Wide: XLSX.utils.aoa_to_sheet([
        ['a', 'b', 'c'],
        [1, 2, 3],
      ]),
    });
    const [wide] = await readWorkbook(XLSX, bytes, 'xlsx', { ...limits, columns: 2 });
    expect(wide).toMatchObject({ columnsCut: true, totalColumns: 3, rowsCut: false });
    expect(toRows(packedCells(wide.cells))).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
    expect([...(wide.cells.keys ?? [])]).toEqual([NaN, NaN, 1, 2]);
  });

  it('doesn’t call a sheet cut when its recorded size only counts empty rows', async () => {
    const sheet = XLSX.utils.aoa_to_sheet(column(3, 'a'));
    sheet['!ref'] = 'A1:B100000';
    const [read] = await readWorkbook(XLSX, xlsxBytes({ Data: sheet }), 'xlsx', limits);
    expect(read).toMatchObject({ rowsCut: false, totalRows: 3 });
  });

  it('stops at the text budget', async () => {
    const [read] = await readWorkbook(XLSX, xlsxBytes({ Data: XLSX.utils.aoa_to_sheet(column(10, 'abc')) }), 'xlsx', {
      ...limits,
      characters: 30,
    });
    // "abc 1" + "1" is 6 characters a row.
    expect(read).toMatchObject({ rowsCut: true });
    expect(read.cells.rowCount).toBe(5);
  });

  it('shows formula results, errors and booleans, and survives formulas with no cached value', async () => {
    const sheet: XLSX.WorkSheet = {
      '!ref': 'A1:D1',
      A1: { t: 'n', f: 'SUM(1,2)' },
      B1: { t: 'e', v: 0x07, w: '#DIV/0!' },
      C1: { t: 'b', v: true },
      D1: { t: 'n', v: 3, f: 'SUM(1,2)' },
    };
    const [read] = await readWorkbook(XLSX, xlsxBytes({ Data: sheet }), 'xlsx', limits);
    expect(toRows(packedCells(read.cells))).toEqual([['', '#DIV/0!', 'TRUE', '3']]);
  });

  it('cuts a CSV by its fields, so a narrow first line can’t let a wide file through', async () => {
    const wide = Array.from({ length: 40 }, (_, row) =>
      Array.from({ length: 10 }, (_, cell) => `${row}.${cell}`).join(','),
    );
    const read = await csv(['Statement for November', ...wide].join('\n'));
    // 1 + 4 × 10 fields fit in 50.
    expect(read).toMatchObject({ totalRows: 41, rowsCut: true });
    expect(read.cells.rowCount).toBe(5);
  });

  it('scans CSV as SheetJS parses it', async () => {
    // A quote inside a field is text; one that opens a field runs to its close, across line breaks.
    expect(scanCsv('a,5" pipe\nb,c\n', ',', 100, 100)).toEqual({ records: 2, kept: 2, end: 14 });
    expect(scanCsv('a\n"b\nc"\nd\n', ',', 2, 100)).toEqual({ records: 3, kept: 2, end: 8 });
    // \r\n, a lone \r and \n all end a record; a blank last line isn't one.
    expect(scanCsv('a\r\nb\rc\nd\n\n', ',', 100, 100).records).toBe(5);
    expect(scanCsv('a\r\nb\rc\nd', ',', 2, 100)).toEqual({ records: 4, kept: 2, end: 5 });
    expect(await csv('x,y\r\n"1\r\n2",3\r\n')).toMatchObject({ totalRows: 2, rowsCut: false });
    expect(toRows(packedCells((await csv('x,y\r\n"1\r\n2",3\r\n')).cells))[1]).toEqual(['1\n2', '3']);
  });

  it('reads a CSV’s sep= line, and one that starts with ID', async () => {
    expect(toRows(packedCells((await csv('sep=;\nname;amount\nCedar;9,5\n')).cells))).toEqual([
      ['name', 'amount'],
      ['Cedar', '9,5'],
    ]);
    expect(toRows(packedCells((await csv('ID,Name\n1,Cedar\n')).cells))).toEqual([
      ['ID', 'Name'],
      ['1', 'Cedar'],
    ]);
  });

  it('decodes UTF-8, UTF-16 and Windows-1252 CSV', () => {
    expect(decodeText(new TextEncoder().encode('﻿café,₹'))).toBe('café,₹');
    expect(decodeText(Uint8Array.from([0xff, 0xfe, 0x63, 0, 0xe9, 0]))).toBe('cé');
    expect(decodeText(Uint8Array.from([0x63, 0x61, 0x66, 0xe9]))).toBe('café');
  });
});

/** What SheetJS reads from the whole file, packed the same way: what a cut-down read must agree with. */
function sheetJsRead(bytes: Uint8Array, rows = 1e9) {
  const book = XLSX.read(bytes, { type: 'array', dense: true, cellDates: true, cellHTML: false, cellFormula: false });
  return book.SheetNames.map((name) => ({
    name,
    rows: toRows(packedCells(packSheet(XLSX, book.Sheets[name], rows, 100).cells)),
  }));
}
const readRows = (sheets: ReadSheet[]) => sheets.map(({ name, cells }) => ({ name, rows: toRows(packedCells(cells)) }));

const LEDGER = [
  ['Date', 'Narration', 'Amount', 'Posted'],
  [new Date(Date.UTC(2025, 0, 31)), 'UPI/Zoë Ünïcode ₹ 中文 😀', 12.5, true],
  [new Date(Date.UTC(1999, 11, 31, 13, 45)), 'a & b < c > d "q"', -0.0001, false],
  [null, 'UPI/Zoë Ünïcode ₹ 中文 😀', 1e15, null],
  ...Array.from({ length: 60 }, (_, index) => [
    new Date(Date.UTC(2024, 0, 1 + index)),
    `NEFT/${index}/rent`,
    index / 7,
    index % 2 === 0,
  ]),
];

describe('reading .xlsx packages', () => {
  const ledger = () => XLSX.utils.aoa_to_sheet(LEDGER, { cellDates: true });

  it('reads the same cells SheetJS reads from the whole file, with shared strings or inline ones', async () => {
    for (const bookSST of [true, false]) {
      const bytes = bookBytes(
        { Ledger: ledger(), Empty: XLSX.utils.aoa_to_sheet([]), Notes: XLSX.utils.aoa_to_sheet([['ok']]) },
        { bookSST },
      );
      expect(readRows(await readWorkbook(XLSX, bytes, 'xlsx'))).toEqual(sheetJsRead(bytes));
    }
  });

  it('makes shared strings inline and cuts a sheet after a row', async () => {
    const entries = zipEntries(bookBytes({ Ledger: ledger() }, { bookSST: true }))!;
    const part = (name: string) => entries.find((entry) => entry.name === name)!;
    const strings = await sharedStrings(part('xl/sharedStrings.xml'));
    expect(strings.count).toBeGreaterThan(60);
    const sheet = await rewriteSheet(part('xl/worksheets/sheet1.xml'), { rows: 3, cells: 1e6, bytes: 1e6 }, strings);
    const xml = new TextDecoder().decode(sheet.xml);
    expect(sheet).toMatchObject({ cut: true, cells: 12, sharedLeft: false });
    expect(xml).toContain('t="inlineStr"><is><t>UPI/Zoë Ünïcode ₹ 中文 😀</t></is>');
    expect(xml).not.toMatch(/t="s"/);
    expect(xml).toMatch(/<row r="3"[^]*<\/row><\/sheetData><\/worksheet>$/);
  });

  it('cuts by row number, as SheetJS does, so a far row counts as past the limit', async () => {
    const sparse = XLSX.utils.aoa_to_sheet([['top']]);
    XLSX.utils.sheet_add_aoa(sparse, [['far']], { origin: 'A5000' });
    const [read] = await readWorkbook(XLSX, xlsxBytes({ Sparse: sparse }), 'xlsx', {
      rows: 40,
      columns: 10,
      cells: 1e6,
      characters: 1e6,
    });
    expect(read).toMatchObject({ rowsCut: true, totalRows: 5000 });
    expect(toRows(packedCells(read.cells))).toEqual([['top']]);
  });

  it('gives a small sheet all of itself and the large ones the rest of the cell budget', async () => {
    const big = (label: string) =>
      XLSX.utils.aoa_to_sheet(Array.from({ length: 50 }, (_, index) => [`${label}${index}`]));
    const sheets = await readWorkbook(
      XLSX,
      xlsxBytes({ A: big('a'), Small: XLSX.utils.aoa_to_sheet([['s1'], ['s2'], ['s3']]), B: big('b') }),
      'xlsx',
      { rows: 100, columns: 10, cells: 43, characters: 1e6 },
    );
    expect(sheets.map(({ name, cells, rowsCut }) => [name, cells.rowCount, rowsCut])).toEqual([
      ['A', 20, true],
      ['Small', 3, false],
      ['B', 20, true],
    ]);
  });

  it('writes a package SheetJS reads', () => {
    const entries = zipEntries(xlsxBytes({ Data: XLSX.utils.aoa_to_sheet([['kept']]) }))!;
    const book = XLSX.read(writeZip(entries), { type: 'array' });
    expect(book.Sheets.Data.A1.v).toBe('kept');
  });

  it('is too large when the shared strings alone are past what can be held', async () => {
    const entries = zipEntries(bookBytes({ Data: XLSX.utils.aoa_to_sheet([['x']]) }, { bookSST: true }))!;
    const huge = new TextEncoder().encode(
      '<sst xmlns="x" count="9000000" uniqueCount="9000000"><si><t>x</t></si></sst>',
    );
    const bytes = writeZip(
      entries.map((entry) =>
        entry.name === 'xl/sharedStrings.xml' ? { ...entry, method: 0, size: huge.length, data: huge } : entry,
      ),
    );
    await expect(readWorkbook(XLSX, bytes, 'xlsx')).rejects.toThrow(TOO_LARGE);
  });

  it('refuses a file named .xlsx that isn’t a workbook', async () => {
    await expect(readWorkbook(XLSX, Uint8Array.from([1, 2, 3, 4, 5]), 'xlsx')).rejects.toThrow('couldn’t be read');
  });
});

describe('reading .xls files', () => {
  const xls = (bookType: XLSX.BookType, sheets: Record<string, XLSX.WorkSheet>) => bookBytes(sheets, { bookType });

  it('reads the workbook stream out of its container, as SheetJS reads the whole file', async () => {
    for (const bookType of ['biff8', 'biff5'] as const) {
      const bytes = xls(bookType, {
        Ledger: XLSX.utils.aoa_to_sheet(LEDGER, { cellDates: true }),
        Notes: XLSX.utils.aoa_to_sheet([['ok']]),
      });
      const stream = oleWorkbook(bytes);
      expect(stream.type).toBe('workbook');
      // A workbook stream starts with its BOF record.
      expect(stream.type === 'workbook' && [...stream.bytes.subarray(0, 2)]).toEqual([0x09, 0x08]);
      expect(readRows(await readWorkbook(XLSX, bytes, 'xls'))).toEqual(sheetJsRead(bytes));
    }
  });

  it('reads a workbook small enough to sit in the container’s mini stream', async () => {
    const bytes = xls('biff8', { T: XLSX.utils.aoa_to_sheet([['a', 1]]) });
    expect(oleWorkbook(bytes).type).toBe('workbook');
    expect(readRows(await readWorkbook(XLSX, bytes, 'xls'))).toEqual([{ name: 'T', rows: [['a', '1']] }]);
  });

  it('reads the oldest .xls files, a bare BIFF stream', async () => {
    const bytes = xls('biff2', {
      Only: XLSX.utils.aoa_to_sheet([
        ['name', 'amount'],
        ['Cedar', 9.5],
      ]),
    });
    expect(readRows(await readWorkbook(XLSX, bytes, 'xls'))).toEqual(sheetJsRead(bytes));
  });

  it('reads HTML and XML saved as .xls, cut by rows', async () => {
    const rows = [['Name', 'Amount'], ...Array.from({ length: 30 }, (_, index) => [`Zoë ${index}`, index])];
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(rows), 'S');
    const limits = { rows: 10, columns: 10, cells: 1e6, characters: 1e6 };
    for (const bookType of ['html', 'xlml'] as const) {
      const bytes = new TextEncoder().encode(XLSX.write(book, { type: 'string', bookType }) as string);
      const [read] = await readWorkbook(XLSX, bytes, 'xls', limits);
      expect(read).toMatchObject({ rowsCut: true, totalRows: 31 });
      expect(toRows(packedCells(read.cells))[9]).toEqual(['Zoë 8', '8']);
    }
  });

  it('cuts each HTML table after its rows, and every table past the text budget', () => {
    const html =
      '<html><table><tr><td>a</td></tr><tr><td>b</td></tr><tr><td>c</td></tr></table><p>x</p><table><tr><td>d</td></tr></table></html>';
    expect(cutMarkup(html, 'html', 2, 1e6)).toEqual({
      text: '<html><table><tr><td>a</td></tr><tr><td>b</td></tr></table><p>x</p><table><tr><td>d</td></tr></table></html>',
      rows: [3, 1],
      cut: [true, false],
    });
    expect(cutMarkup(html, 'html', 100, 10).cut).toEqual([true, false]);
  });

  it('reads delimited text saved as .xls as CSV', async () => {
    const [read] = await readWorkbook(XLSX, new TextEncoder().encode('code\tamount\n007\t1,5\n'), 'xls');
    expect(toRows(packedCells(read.cells))).toEqual([
      ['code', 'amount'],
      ['007', '1,5'],
    ]);
  });
});

describe('packCsv', () => {
  const pack = (text: string, delimiter = ',') => {
    const { cells } = packCsv(text, delimiter, 0, text.length, 100, 1e9);
    return toRows(packedCells(cells));
  };
  /** SheetJS reading the same text raw, packed the same way. */
  const sheetJs = (text: string, delimiter = ',') => {
    const book = XLSX.read(text, { type: 'string', raw: true, dense: true, FS: delimiter });
    return toRows(packedCells(packSheet(XLSX, book.Sheets[book.SheetNames[0]], 1e9, 100).cells));
  };

  it('reads fields as SheetJS reads them', () => {
    for (const text of [
      'a,"b ""quoted"" c",d\r\n"multi\r\nline",,"x"tail\n',
      '"",",",  ,"\n',
      'a;b\rc;"d;e"\r\n\n\nf',
      'Zoë,₹,中\n"stray"quote",5" pipe\n',
    ]) {
      expect(pack(text, text.includes(';') ? ';' : ',')).toEqual(sheetJs(text, text.includes(';') ? ';' : ','));
    }
  });

  it('reads a CSV SheetJS takes for a dBASE file', () => {
    // SheetJS reads a file that starts "1 \n\n" as dBASE, and finds nothing in it.
    expect(pack('1 \n\nZoë;  ;\r\n', ';')).toEqual([['1 '], [''], ['Zoë']]);
  });

  it('drops trailing blank rows and columns, and says what was past the limits', () => {
    expect(pack('a,,\n,,\n\n')).toEqual([['a']]);
    const text = 'a,b,c\nd,e,f\n';
    expect(packCsv(text, ',', 0, text.length, 2, 1e9)).toMatchObject({ moreColumns: true, moreRows: false, widest: 3 });
    expect(packCsv(text, ',', 0, text.length, 100, 4)).toMatchObject({ moreRows: true });
  });
});

describe('loadWorkbook', () => {
  const textOf = (sheet: { cells: Parameters<typeof toRows>[0] }) => toRows(sheet.cells);

  it('reads every sheet of an xlsx, keeping addresses from A1', async () => {
    const offset = XLSX.utils.aoa_to_sheet([['Total', 42]], { origin: 'B3' });
    const sheets = await loadWorkbook(xlsxUrl({ Summary: offset, Notes: XLSX.utils.aoa_to_sheet([['ok']]) }), {});
    expect(sheets.map((item) => item.name)).toEqual(['Summary', 'Notes']);
    expect(textOf(sheets[0])).toEqual([
      ['', '', ''],
      ['', '', ''],
      ['', 'Total', '42'],
    ]);
    expect(sheets[0]).toMatchObject({ rowsCut: false, columnsCut: false });
  });

  it('reads a sheet far past the old 500-row preview', async () => {
    const rows = Array.from({ length: 20_000 }, (_, index) => [`row ${index + 1}`, index]);
    const [big] = await loadWorkbook(xlsxUrl({ Big: XLSX.utils.aoa_to_sheet(rows) }), {});
    expect(big.cells.rowCount).toBe(20_000);
    expect(big.cells.text(19_999, 0)).toBe('row 20000');
    expect(big.rowsCut).toBe(false);
  });

  it('keeps CSV text verbatim', async () => {
    const [csv] = await loadWorkbook(csvUrl('code;amount\n007;1,5\n'), { fileName: 'a.csv' });
    expect(textOf(csv)).toEqual([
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
    [401, 'Your session has expired. Sign in again to see this file.'],
    [403, 'You don’t have access to this file.'],
    [404, 'This file is no longer available.'],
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

  it('says it could not load the file when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    try {
      await expect(loadWorkbook('https://files.example/a.csv', { fileName: 'a.csv' })).rejects.toThrow(
        'Could not load this file.',
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Spreadsheet', () => {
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

  it('refuses a paste past the editing limits', () => {
    const onChange = vi.fn();
    render(<Spreadsheet fieldName="sheet" value={[sheet]} allowEdit onChange={onChange} />);
    const grid = screen.getByRole('grid');
    const lines = Array.from({ length: MAX_EDIT_ROWS + 10 }, () => 'x').join('\n');
    fireEvent.paste(grid, { clipboardData: { getData: () => lines } });
    expect(screen.getByRole('alert')).toHaveTextContent('That goes past an editable sheet’s 5,000 rows or 50 columns.');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows a large sheet read-only, drawing only the rows on screen', async () => {
    const big = Array.from({ length: 50_000 }, (_, index) => `row ${index + 1}`).join('\n');
    render(<Spreadsheet fieldName="sheet" src={csvUrl(big)} fileName="big.csv" allowEdit />);
    await waitFor(() => expect(screen.getByRole('grid')).toHaveAttribute('aria-readonly', 'true'));
    expect(screen.getByRole('grid')).toHaveAttribute('aria-rowcount', '50001');
    expect(screen.getAllByRole('row').length).toBeLessThan(40);
    expect(screen.getByText('Editing is off for sheets over 5,000 rows or 50 columns.')).toBeInTheDocument();
  });

  it('shows why a file did not load, keeps its download, and tries again', async () => {
    vi.mocked(loadWorkbook)
      .mockRejectedValueOnce(new Error('The server couldn’t send this file. Try again.'))
      .mockResolvedValueOnce([
        {
          name: 'Ledger',
          cells: rowCells([['Account'], ['Cash']]),
          totalRows: 2,
          totalColumns: 1,
          rowsCut: false,
          columnsCut: false,
        },
      ]);
    render(<Spreadsheet fieldName="sheet" src="https://files.example/ledger.xlsx" fileName="ledger.xlsx" />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Couldn’t show this spreadsheet');
    expect(alert).toHaveTextContent('The server couldn’t send this file. Try again.');
    expect(screen.getByRole('link', { name: 'Download Excel' })).toHaveAttribute(
      'href',
      'https://files.example/ledger.xlsx',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('gridcell', { name: 'Cash' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('says when a file was cut at the limits', async () => {
    vi.mocked(loadWorkbook).mockResolvedValueOnce([
      {
        name: 'Ledger',
        cells: rowCells([['Account'], ['Cash']]),
        totalRows: 1_200_000,
        totalColumns: 120,
        rowsCut: true,
        columnsCut: true,
      },
    ]);
    render(<Spreadsheet fieldName="sheet" src="https://files.example/ledger.xlsx" fileName="ledger.xlsx" allowEdit />);
    expect(
      await screen.findByText(
        'Showing the first 2 of 1,200,000 rows and the first 100 of 120 columns. Download the file to see everything. Editing is off for files this large.',
      ),
    ).toBeInTheDocument();
  });

  describe('sorting', () => {
    const report = {
      name: 'Report',
      rows: [
        ['Project', 'Amount'],
        ['Juniper', '18,000.00'],
        ['Cedar', '9,500.00'],
        ['Aspen', '12,250.00'],
      ],
    };
    const firstColumn = () =>
      screen
        .getAllByRole('row')
        .slice(2)
        .map((row) => row.querySelector('[role="gridcell"]')?.textContent);
    const rowNumbers = () =>
      screen
        .getAllByRole('rowheader')
        .slice(1, 4)
        .map((cell) => cell.textContent);

    it('sorts the view by a column: ascending, descending, then file order', async () => {
      const onChange = vi.fn();
      render(<Spreadsheet fieldName="sheet" value={[report]} onChange={onChange} />);
      await userEvent.click(screen.getByRole('button', { name: 'Sort by Amount, ascending' }));
      expect(firstColumn()).toEqual(['Cedar', 'Aspen', 'Juniper', '', '', '', '', '']);
      // Row numbers stay the file's, so an address still names the same cell.
      expect(rowNumbers()).toEqual(['3', '4', '2']);
      await userEvent.click(screen.getByRole('button', { name: 'Sort by Amount, descending' }));
      expect(firstColumn().slice(0, 3)).toEqual(['Juniper', 'Aspen', 'Cedar']);
      await userEvent.click(screen.getByRole('button', { name: 'Stop sorting by Amount' }));
      expect(firstColumn().slice(0, 3)).toEqual(['Juniper', 'Cedar', 'Aspen']);
      expect(onChange).not.toHaveBeenCalled();
    });

    it('shows the selected cell’s file address while sorted', async () => {
      render(<Spreadsheet fieldName="sheet" value={[report]} />);
      await userEvent.click(screen.getByRole('button', { name: 'Sort by Project, ascending' }));
      await userEvent.click(screen.getByRole('gridcell', { name: 'Aspen' }));
      expect(screen.getByRole('status', { name: 'Selected cell' })).toHaveTextContent('A4');
      expect(screen.getByRole('textbox', { name: 'Selected cell value' })).toHaveValue('Aspen');
    });

    it('sorts from the keyboard with Enter on a first-row cell', async () => {
      render(<Spreadsheet fieldName="sheet" value={[report]} activeCell="A1" />);
      screen.getByRole('grid').focus();
      await userEvent.keyboard('{Enter}');
      expect(firstColumn().slice(0, 3)).toEqual(['Aspen', 'Cedar', 'Juniper']);
    });

    it('sorts a long column without blocking, then shows it', async () => {
      const rows = [['Reference'], ...Array.from({ length: 12_000 }, (_, index) => [`INV-${12_000 - index}`])];
      render(<Spreadsheet fieldName="sheet" value={[{ name: 'Long', rows }]} />);
      await userEvent.click(screen.getByRole('button', { name: 'Sort by Reference, ascending' }));
      await waitFor(() => expect(firstColumn()[0]).toBe('INV-1'));
      expect(screen.getByRole('button', { name: 'Sort by Reference, descending' })).toBeInTheDocument();
      expect(screen.getByText('Sorted by Reference, ascending.')).toBeInTheDocument();
    });

    it('is off while cells can be edited, and when disabled', () => {
      const { rerender } = render(<Spreadsheet fieldName="sheet" value={[report]} allowEdit />);
      expect(screen.queryByRole('button', { name: /^Sort by/ })).toBeNull();
      rerender(<Spreadsheet fieldName="sheet" value={[report]} disabled />);
      expect(screen.queryByRole('button', { name: /^Sort by/ })).toBeNull();
    });
  });

  it('reports invalid props and renders nothing', () => {
    const onError = vi.fn();
    const { container } = render(<Spreadsheet fieldName="sheet" value={[{ name: '', rows: [] }]} onError={onError} />);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/value/0/name' }));
    expect(container).toBeEmptyDOMElement();
  });
});
