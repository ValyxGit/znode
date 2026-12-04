import { describe, expect, it } from 'vitest';
import {
  retainGridSelection,
  retainSelectedRows,
  retainSelectionIds,
  resolveSelectedRows,
} from './useFilteredSelection';

describe('filtered selection membership', () => {
  const eligible = new Set(Array.from({ length: 150 }, (_, index) => `row-${index}`));
  it('removes hidden IDs while preserving selections beyond the first pagination page', () => {
    expect(retainSelectionIds(new Set(['row-0', 'row-149', 'hidden']), eligible)).toEqual(
      new Set(['row-0', 'row-149']),
    );
    expect(retainGridSelection({ 'row-0': true, 'row-149': true, hidden: true }, eligible)).toEqual({
      'row-0': true,
      'row-149': true,
    });
  });
  it('removes stale selected record snapshots, including when matches become empty', () => {
    const rows = [
      { id: 'row-0', amount: 10 },
      { id: 'hidden', amount: 20 },
    ];
    expect(retainSelectedRows(rows, eligible, (row) => row.id)).toEqual([rows[0]]);
    expect(retainSelectedRows(rows, new Set(), (row) => row.id)).toEqual([]);
  });
  it('returns unchanged references when membership is unchanged to prevent render loops', () => {
    const ids = new Set(['row-149']);
    const rows = [{ id: 'row-149' }];
    const grid = { 'row-149': true, hidden: false };
    expect(retainSelectionIds(ids, eligible)).toBe(ids);
    expect(retainSelectedRows(rows, eligible, (row) => row.id)).toBe(rows);
    expect(retainGridSelection(grid, eligible)).toBe(grid);
  });
  it('supports fee identity accessors without broadening the source collection', () => {
    const rows = [{ fee: { id: 'fee-a' } }, { fee: { id: 'fee-b' } }];
    expect(retainSelectedRows(rows, new Set(['fee-a']), (row) => row.fee.id)).toEqual([rows[0]]);
    expect(rows).toHaveLength(2);
  });
  it('resolves selected snapshots from the entire current matching set across pages', () => {
    const rows = Array.from({ length: 150 }, (_, index) => ({ id: `row-${index}`, amount: index }));
    expect(resolveSelectedRows(rows, { 'row-0': true, 'row-149': true, hidden: true }, (row) => row.id)).toEqual([
      rows[0],
      rows[149],
    ]);
    const updated = rows.map((row) => (row.id === 'row-149' ? { ...row, amount: 500 } : row));
    expect(resolveSelectedRows(updated, { 'row-149': true }, (row) => row.id)[0].amount).toBe(500);
  });
});
