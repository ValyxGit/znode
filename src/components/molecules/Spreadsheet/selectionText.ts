import { columnLetter } from './spreadsheetFile';

/** One selected block. Rows and columns are zero-based, and rows are the file's, whatever the sort or filter. */
export type SelectedRange = {
  /** In ascending order; null for whole columns. */
  rows: readonly number[] | null;
  /** First and last; null for whole rows. */
  columns: readonly [number, number] | null;
};

/** [4, 1, 2] sorted → [[1, 2], [4, 4]]: a sort or a filter can leave gaps in what looks like one block. */
function runsOf(rows: readonly number[]): [number, number][] {
  const runs: [number, number][] = [];
  for (const row of rows) {
    const last = runs.at(-1);
    if (last && row === last[1] + 1) last[1] = row;
    else runs.push([row, row]);
  }
  return runs;
}

const span = (first: string, last: string, joint: string) => (first === last ? first : `${first}${joint}${last}`);

function list(noun: string, parts: readonly string[], isOne: boolean) {
  return parts.length ? [`${noun}${isOne ? '' : 's'} ${parts.join(', ')}`] : [];
}

/** The selection as a person would say it: "cell A15", "cells B2:D5", "rows 2–5, 9", "column C" or "the whole sheet". */
export function describeSelection(ranges: readonly SelectedRange[]): string {
  if (ranges.some(({ rows, columns }) => !rows && !columns)) return 'the whole sheet';
  const cells: string[] = [];
  const rowRuns: string[] = [];
  const columnRuns: string[] = [];
  for (const { rows, columns } of ranges) {
    const [from, to] = columns ? columns.map(columnLetter) : ['', ''];
    if (!rows) columnRuns.push(span(from, to, '–'));
    else {
      for (const [first, last] of runsOf(rows)) {
        if (columns) cells.push(span(`${from}${first + 1}`, `${to}${last + 1}`, ':'));
        else rowRuns.push(span(`${first + 1}`, `${last + 1}`, '–'));
      }
    }
  }
  const isOne = (parts: readonly string[]) => parts.length === 1 && !/[–:]/.test(parts[0]);
  return [
    ...list('column', columnRuns, isOne(columnRuns)),
    ...list('row', rowRuns, isOne(rowRuns)),
    ...list('cell', cells, isOne(cells)),
  ].join(', ');
}

/** The first row's text over a lone cell or column, e.g. "amount_inr"; empty for anything else, and for that row itself. */
export function headingOf(ranges: readonly SelectedRange[], firstRow: readonly string[] = []): string {
  if (ranges.length !== 1) return '';
  const [{ rows, columns }] = ranges;
  if (!columns || columns[0] !== columns[1]) return '';
  if (rows && (rows.length !== 1 || rows[0] === 0)) return '';
  // On one line: the selection is the message's first line.
  return (firstRow[columns[0]] ?? '').replace(/\s+/g, ' ').trim();
}

/** The reference as text, the cells first: "Cell A15 · amount_inr · Tab “Annex 1” · recon.xlsx". */
export function selectionText(cells: string, file: { name: string; tab?: string; heading?: string }): string {
  const place = `${cells[0].toUpperCase()}${cells.slice(1)}`;
  const parts = [place, file.heading, file.tab && `Tab “${file.tab}”`, file.name];
  return parts.filter(Boolean).join(' · ');
}
