import { describe, expect, it } from 'vitest';
import { describeSelection, headingOf, selectionText, type SelectedRange } from './selectionText';

describe('describeSelection', () => {
  it.each<[string, SelectedRange[], string]>([
    ['one cell', [{ rows: [14], columns: [0, 0] }], 'cell A15'],
    ['a block', [{ rows: [1, 2, 3, 4], columns: [1, 3] }], 'cells B2:D5'],
    ['one row', [{ rows: [13], columns: null }], 'row 14'],
    ['rows', [{ rows: [1, 2, 3], columns: null }], 'rows 2–4'],
    ['one column', [{ rows: null, columns: [2, 2] }], 'column C'],
    ['columns', [{ rows: null, columns: [0, 2] }], 'columns A–C'],
    ['everything', [{ rows: null, columns: null }], 'the whole sheet'],
    ['nothing', [], ''],
    ['rows apart after a sort or a filter', [{ rows: [4, 15, 40], columns: [0, 1] }], 'cells A5:B5, A16:B16, A41:B41'],
    [
      'several ranges',
      [
        { rows: [1], columns: null },
        { rows: [4], columns: [1, 1] },
      ],
      'row 2, cell B5',
    ],
  ])('names %s', (_name, ranges, text) => {
    expect(describeSelection(ranges)).toBe(text);
  });
});

describe('headingOf', () => {
  const firstRow = ['id', ' amount\n(INR) ', ''];
  it.each<[string, SelectedRange[], string]>([
    ['a cell', [{ rows: [14], columns: [0, 0] }], 'id'],
    ['a column, on one line', [{ rows: null, columns: [1, 1] }], 'amount (INR)'],
    ['a column with no heading', [{ rows: null, columns: [2, 2] }], ''],
    ['the heading itself', [{ rows: [0], columns: [0, 0] }], ''],
    ['cells down a column', [{ rows: [1, 2], columns: [0, 0] }], ''],
    ['a block', [{ rows: [1], columns: [0, 1] }], ''],
    ['a row', [{ rows: [1], columns: null }], ''],
    [
      'two cells',
      [
        { rows: [1], columns: [0, 0] },
        { rows: [4], columns: [0, 0] },
      ],
      '',
    ],
  ])('of %s', (_name, ranges, heading) => {
    expect(headingOf(ranges, firstRow)).toBe(heading);
  });
});

it('puts the cells first, then the column’s heading, the tab and the file', () => {
  expect(selectionText('cell A15', { name: 'recon.xlsx', tab: 'Annex 1', heading: 'id' })).toBe(
    'Cell A15 · id · Tab “Annex 1” · recon.xlsx',
  );
  expect(selectionText('rows 2–4', { name: 'form26as.csv' })).toBe('Rows 2–4 · form26as.csv');
});
