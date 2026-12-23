# Free Univer Sheets: getting back the rows a user has selected

Scope and method:

- Version checked: `@univerjs/presets` / `@univerjs/preset-sheets-core` / `@univerjs/sheets` **1.7.0**, npm `latest`, licence Apache-2.0, released 2026-12-23 — [npm registry](https://www.npmjs.com/package/@univerjs/sheets), [GitHub releases](https://github.com/dream-num/univer/releases). The docs site pages read were still labelled documentation version 1.6.3 — [docs](https://docs.univer.ai/guides/sheets/features/core/range-selection.md).
- Source was read at tag `v1.7.0` (commit 7cddf57).
- **"Own test"** below means a throwaway page run in headless Chromium on macOS on 2026-12-23: the four free presets (core, filter, sort, data validation) at 1.7.0, no licence key, a 20 x 6 sheet with a header row and 12 records, driven with real mouse and keyboard events. It is not a published source. Not tested: Windows, touch, other browsers, large sheets.
- Row and column indexes are 0-based everywhere. `RANGE_TYPE`: NORMAL = 0, ROW = 1, COLUMN = 2, ALL = 3 — [typedef.ts L473](https://github.com/dream-num/univer/blob/v1.7.0/packages/core/src/sheets/typedef.ts#L473)

## 1. Which selection APIs exist in the free Facade API, and what do they return?

### Takeaway

Yes, free Univer reports selected rows. `fWorksheet.getSelection().getActiveRangeList()` returns every selected range, and each range gives start row, end row and a type that says whether whole rows were picked. It returns ranges, not a ready-made list of records.

### Cited Findings

- `FWorksheet.getSelection(): FSelection | null` — [f-worksheet.ts L250](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-worksheet.ts#L250)
- `FSelection.getActiveRangeList(): FRange[]` returns all selected ranges. `FSelection.getActiveRange(): FRange | null` returns only the range holding the active cell (the last one picked in a multi-selection). `FSelection.getCurrentCell()` returns the primary cell with `actualRow` / `actualColumn`. — [f-selection.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-selection.ts#L82), [FSelection reference](https://docs.univer.ai/reference/facade/selection)
- `FWorkbook.getActiveRange(): FRange | null` and `FWorkbook.getActiveCell(): FRange | null` also exist; both cover the primary range only. — [f-workbook.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-workbook.ts#L548)
- `FRange` readers: `getRange(): IRange` (`{ startRow, endRow, startColumn, endColumn, rangeType?, ... }`), `getRow()`, `getLastRow()`, `getHeight()`, `getColumn()`, `getLastColumn()`, `getWidth()`, `getA1Notation()`, `getValues()`, `getRawValues()`, `getDisplayValues()`, `getCellDataGrid()`. — [f-range.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-range.ts#L608)
- Setting a selection from code: `fRange.activate()`, `fWorksheet.setActiveRange(range)`, its alias `fWorksheet.setActiveSelection(range)`, `fWorkbook.setActiveRange(range)`. Each takes **one** `FRange`. — [docs](https://docs.univer.ai/guides/sheets/features/core/range-selection), [f-workbook.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-workbook.ts#L548)
- `fWorkbook.disableSelection()` / `enableSelection()` / `transparentSelection()` / `showSelection()`: disabled selection stops responding; transparent selection still works but is invisible. — [docs](https://docs.univer.ai/guides/sheets/features/core/range-selection)
- All of this is in `@univerjs/sheets` and `@univerjs/sheets-ui`, both Apache-2.0. The README says the open-source packages can be used in commercial applications, and that the sheet quick start needs no commercial licence. — [README](https://github.com/dream-num/univer/blob/v1.7.0/README.md)
- Own test: installing the four free presets pulled in 31 Apache-2.0 `@univerjs/*` packages and no `@univerjs-pro/*` package.

### Inferences

- `FWorksheet.getSelection()` ignores which worksheet it is called on: the source reads the selections of the _currently active_ sheet. In the own test, calling it on an inactive, smaller sheet and then `getActiveRangeList()` threw `Range is out of bounds`. Always call it on `fWorkbook.getActiveSheet()`.
- No facade method sets several ranges at once, so restoring a non-contiguous row selection from code would need the lower-level `sheet.operation.set-selections` command. That was not tested.

### Gaps

- `univerAPI.Enum.RANGE_TYPE` is undefined in 1.7.0 (own test). Use the numbers, or import `RANGE_TYPE` from `@univerjs/core`.

## 2. Which events tell the host the selection changed?

### Takeaway

Use `univerAPI.Event.SelectionChanged`. It fires for mouse, keyboard and code-driven changes and carries all selected ranges. It does **not** fire when a sort puts a different record under the selected row.

### Cited Findings

- Four events exist: `SelectionMoveStart`, `SelectionMoving`, `SelectionMoveEnd`, `SelectionChanged`. All carry `{ workbook, worksheet, selections: IRange[] }`. — [f-event.ts L235](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/facade/f-event.ts#L235)
- `selections` are plain `IRange` objects, not `FRange`. — [f-univer.ts L870](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/facade/f-univer.ts#L870)
- `SelectionChanged` merges "move end" and "set" and drops consecutive identical selections. — [selection.service.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/services/selections/selection.service.ts#L108)
- Older form: `fWorkbook.onSelectionChange((selections: IRange[]) => void): IDisposable`. It listens to "move end" only. — [f-workbook.ts L548](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-workbook.ts#L548)
- `RowHeaderClick`, `RowHeaderPointerDown`, `RowHeaderPointerUp`, `RowHeaderHover` carry `{ workbook, worksheet, row }`. — [f-event.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/facade/f-event.ts#L211)
- In plugin mode the events need `import '@univerjs/sheets-ui/facade'`. — [docs](https://docs.univer.ai/guides/sheets/features/core/range-selection)
- PR #8108, "resolve global selection service for facade selection events" (merged 2026-11-06, first in v1.4.0), fixed how these events find the selection service. — [PR #8108](https://github.com/dream-num/univer/pull/8108)

```ts
const sub = univerAPI.addEvent(univerAPI.Event.SelectionChanged, ({ worksheet, selections }) => {
  // selections: [{ startRow, endRow, startColumn, endColumn, rangeType }, ...]
});
sub.dispose();
```

Own test, payloads seen (sheet of 20 rows x 6 columns):

| User action                                | `selections`                                         |
| ------------------------------------------ | ---------------------------------------------------- |
| Click row header 3                         | `rows 2-2, cols 0-5, rangeType 1`                    |
| Cmd + row header 5 (macOS)                 | two ranges: rows 2-2 and 4-4, both type 1            |
| Shift + row header, or drag headers 3 to 6 | one range: rows 2-5, type 1                          |
| Click one cell B3                          | `rows 2-2, cols 1-1, type 0`                         |
| Click column header B                      | `rows 0-19, cols 1-1, type 2`                        |
| Click the corner (select all)              | `rows 0-19, cols 0-5, type 3`                        |
| `setActiveRange()` from code               | only `SelectionChanged` fires, `rangeType` undefined |

- Own test: re-clicking the same cell fires `onSelectionChange` and `SelectionMoveEnd` again but not `SelectionChanged`.
- Own test: `onSelectionChange` and `SelectionMoveEnd` fire once with `[]` on subscribe or load; `SelectionChanged` does not.

### Inferences

- Pin 1.4.0 or later if relying on these events. Which earlier versions had the events silently missing was not established.
- Hiding a row or column by API also moves the selection and fires `SelectionChanged` (own test), so a handler should tolerate changes the user did not make.

### Gaps

- PR #8108 has no linked issue or description, so the user-visible symptom is inferred from its title, diff and test.

## 3. How do you turn a selection into row data?

### Takeaway

Read the row numbers from every range, drop header, blank and hidden rows, then read the full width of each row. The helper below does this and passed the own test for Cmd-multi-select, single cell, select-all, filtered and read-only cases.

### Cited Findings

- `FRange.getValues()` returns a 2D array for exactly the selected columns. — [f-range.ts L608](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-range.ts#L608)
- Select-all is built as row 0 to last row and column 0 to last column with `RANGE_TYPE.ALL`, so it includes the header row and empty rows. — [base-selection-render.service.ts L963](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/services/selection/base-selection-render.service.ts#L963)
- Multi-select key is Cmd on macOS and Ctrl elsewhere. — [selection-input.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/common/selection-input.ts#L27)

Helper (own test, 1.7.0):

```ts
function getSelectedRecords(univerAPI, { headerRows = 1, idColumn = 3, wholeRowsOnly = false } = {}) {
  const ws = univerAPI.getActiveWorkbook().getActiveSheet();
  const core = ws.getSheet(); // core Worksheet, for visibility
  const last = ws.getLastRow(); // last row that has content
  const width = ws.getLastColumn() + 1;
  const rows = new Set(); // de-duplicates overlapping ranges
  for (const range of ws.getSelection()?.getActiveRangeList() ?? []) {
    const { startRow, endRow, rangeType } = range.getRange();
    if (wholeRowsOnly && rangeType !== 1 && rangeType !== 3) continue; // ROW or ALL
    for (let r = Math.max(startRow, headerRows); r <= Math.min(endRow, last); r++)
      if (core.getRowVisible(r)) rows.add(r);
  }
  return [...rows]
    .sort((a, b) => a - b)
    .map((r) => ({
      row: r,
      id: ws.getRange(r, idColumn).getValue(),
      values: ws.getRange(r, 0, 1, width).getValues()[0],
    }));
}
```

| Case                       | What to do                                                                                                                   |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Whole rows by header click | `rangeType` is 1; `getValues()` already returns full rows, including hidden columns (own test)                               |
| Several rows with Cmd/Ctrl | Loop over `getActiveRangeList()`; `getActiveRange()` gives only the last one                                                 |
| A few cells inside a row   | `rangeType` is 0; decide whether that counts as "row selected" (`wholeRowsOnly`) and widen the range to read the full record |
| Whole column or select-all | Type 2 or 3; trim the header row and rows after `getLastRow()`                                                               |

### Inferences

- A plain cell click counts as a selected row unless the host filters on `rangeType`. For "rows selected" semantics, accept only types 1 and 3.

### Gaps

- Performance of the per-row loop on very large sheets was not measured.

## 4. Does a selection that spans filtered or hidden rows include them?

### Takeaway

Yes, hidden rows are included. The host must remove them, and `worksheet.getSheet().getRowVisible(row)` is the simplest reliable check.

### Cited Findings

- Own test: with a filter leaving 4 of 12 records visible, dragging across the visible area gave one range, rows 1-13, and `getValues()` returned all 13 rows including the filtered-out ones.
- `Worksheet.getRowVisible(row)` is false when a row is filtered out **or** manually hidden. `getRowFiltered(row)` covers the filter only; `getRowRawVisible(row)` covers manual hiding only. — [worksheet.ts L943](https://github.com/dream-num/univer/blob/v1.7.0/packages/core/src/sheets/worksheet.ts#L943)
- These methods are on the core `Worksheet`, reached through the public facade method `FWorksheet.getSheet()`. — [f-worksheet.ts L175](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-worksheet.ts#L175)
- `worksheet.getFilter()?.getFilteredOutRows(): number[]` lists the filtered-out rows. — [f-filter.ts L89](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/facade/f-filter.ts#L89), [filter docs](https://docs.univer.ai/guides/sheets/features/filter)
- Filter is open source. — [feature comparison](https://univer.ai/compare/)

### Inferences

- Traps with similar names: core `getVisibleRows()` and `getHiddenRows()` look only at manual hiding and ignore the filter ([row-manager.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/core/src/sheets/row-manager.ts#L213), own test). `FWorksheet.getVisibleRange()` means the scrolled viewport, not filter state.
- `getFilteredOutRows()` sorts as text, not numbers, because the source calls `.sort()` with no comparator. Own test returned `[10,11,12,5,6,7,8,9]`. Put it in a `Set` and don't rely on order.

### Gaps

- No facade-level "visible rows of this range" method was found.

## 5. After a sort, how do you map a selected row back to a stable record ID?

### Takeaway

Put the ID in the cells, best as a hidden ID column. Row-level metadata does **not** move with a sort. After a sort the selection stays on the same row number, which now holds a different record, and no selection event fires.

### Cited Findings

- Sorting runs `sheet.mutation.reorder-range`, which moves cloned cell data inside the sorted range only. It does not touch row data. — [reorder-range.mutation.ts L41](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/commands/mutations/reorder-range.mutation.ts#L41)
- Metadata APIs: `FRange.setCustomMetaData(data)` / `getCustomMetaData()` / `getCustomMetaDatas()` for cells; `FWorksheet.setRowCustomMetadata(index, data)` / `getRowCustomMetadata(index)` and `setRowCustom({...})` for rows. — [f-range.ts L1124](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-range.ts#L1124), [f-worksheet.ts L2718](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-worksheet.ts#L2718)
- These methods log a warning: "The sheets custom field is not recommended for external use. Use it at your own risk." — [const.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/const.ts#L17)
- `univerAPI.Event.SheetRangeSorted` exists. — [sheets-sort f-event.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/facade/f-event.ts#L38)

Own test after sorting `A2:D13` by an amount column:

| Where the ID was stored                                                             | Correct after sort?                 |
| ----------------------------------------------------------------------------------- | ----------------------------------- |
| Value in an ID column inside the sorted range (also when hidden with `hideColumns`) | Yes                                 |
| Cell `custom: { recordId }`                                                         | Yes                                 |
| Row `custom` / `setRowCustomMetadata`                                               | **No**, stays at the old row number |

- Own test: row 3 was selected (`rec2`); after the sort the selection was still row 3, now `rec4`. `SelectionChanged` did not fire; `SheetRangeSorted` did.

### Inferences

- The host should keep selected **IDs**, not row numbers, and re-read or clear the selection on `SheetRangeSorted`.
- The ID column must be inside the range being sorted, or IDs will no longer line up with their rows.

### Gaps

- Sorting through the filter menu or toolbar was not separately tested; the test used `FRange.sort()`.

## 6. Checkbox-style row selection

### Takeaway

No built-in data-grid style "tick to select row" feature was found. Two free workarounds were tested and work: a real checkbox column, or ticks drawn in the row header.

### Cited Findings

- Checkboxes come from data validation: `univerAPI.newDataValidation().requireCheckbox(checkedValue?, uncheckedValue?).build()`, then `fRange.setDataValidation(rule)`. — [builder source L256](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-data-validation/src/facade/f-data-validation-builder.ts#L256), [docs](https://docs.univer.ai/guides/sheets/features/data-validation)
- Free: `@univerjs/sheets-data-validation` 1.7.0 is Apache-2.0 ([npm](https://www.npmjs.com/package/@univerjs/sheets-data-validation)), and the vendor lists data validation and in-cell checkboxes as open source ([comparison](https://univer.ai/compare/)).
- Clicking a checkbox runs the normal "set range values" command, so it is a cell edit. — [checkbox-widget.ts L210](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-data-validation-ui/src/views/widgets/checkbox-widget.ts#L210)
- `SheetValueChanged` carries `{ effectedRanges: FRange[], payload }`. — [f-event.ts L612](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-event.ts#L612)
- `fWorksheet.customizeRowHeader({ headerStyle, rowsCfg })` sets the text and style of each row header. — [f-worksheet.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/facade/f-worksheet.ts#L503)

**Option A, checkbox column (own test):**

```ts
const rule = univerAPI.newDataValidation().requireCheckbox().build();
ws.getRange('A2:A13').setDataValidation(rule);
univerAPI.addEvent(univerAPI.Event.SheetValueChanged, ({ effectedRanges }) => {
  if (!effectedRanges.some((r) => r.getColumn() === 0)) return;
  const ticked = ws
    .getRange('A2:D13')
    .getValues()
    .filter((r) => r[0] === true || r[0] === 1 || r[0] === '1')
    .map((r) => r[3]); // record ID column
});
```

- One click toggles it and fires `SheetValueChanged` with `["A3"]`.
- A cell loaded as boolean `false` reads `false` before the first click and number `1` / `0` afterwards, so check both forms.
- Not directly tested: ticks should move with the row on a sort if the checkbox column is in the sorted range, because they are cell values (section 5).

**Option B, ticks in the row header (own test, works in read-only):** keep a `Set` of picked rows in the host, toggle it on `RowHeaderClick`, and redraw with `customizeRowHeader({ rowsCfg: { 2: { text: '[x] 3' } } })`. The labels are keyed by row number, so the host must rebuild them after a sort. Caveat: plain clicks on single rows toggled correctly, but when a row was already part of a multi-row selection, clicking its header fired no `RowHeaderClick`, so that tick would be missed. `RowHeaderPointerDown` was not tried as a replacement.

### Inferences

- Option A suits editable sheets; Option B suits read-only sheets and avoids putting a non-data column in the sheet.
- A third option is to render the host's own list or buttons outside the grid. Floating DOM and custom canvas extensions (`registerSheetRowHeaderExtension`) also exist but need more code; neither was tested.

### Gaps

- Issue searches for checkbox row selection returned nothing, so "not built in" rests on the source, docs and an empty search rather than a vendor statement.
- No "select all" tick for either option; the host has to build it.

## 7. Does selection work while the workbook is read-only? Is permission free?

### Takeaway

Yes. In the own test, row selection and its events worked in both read-only modes. The trade-off is that read-only also blocks checkboxes and sorting.

### Cited Findings

- Read-only switches: `fWorkbook.setEditable(false)`, or `await fWorkbook.getWorkbookPermission().setMode('viewer')`. — [f-workbook.ts L576](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/f-workbook.ts#L576), [permission docs](https://docs.univer.ai/guides/sheets/features/core/permission)
- Sorting needs `WorkbookEditablePermission`, `WorksheetEditPermission`, `WorksheetSortPermission` and the edit point of every protected range it touches. — [permission docs](https://docs.univer.ai/guides/sheets/features/core/permission)
- Licence: the permission code used is in the Apache-2.0 `@univerjs/sheets` package. The vendor's comparison marks sheet and cell/range protection as open source but does **not** mark "Protect Workbook" as such. — [f-range-protection-rule.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/permission/f-range-protection-rule.ts#L200), [comparison](https://univer.ai/compare/)

Own test, no licence key:

| Mode                                                                                | Select rows                       | Type in a cell | Tick checkbox                   | Sort by API |
| ----------------------------------------------------------------------------------- | --------------------------------- | -------------- | ------------------------------- | ----------- |
| `setEditable(false)`                                                                | Works                             | Not tested     | Blocked, silently               | Blocked     |
| `setMode('viewer')`                                                                 | Works, including Cmd multi-select | Blocked        | Blocked, silently               | Not tested  |
| Range protection on data columns, `rule.setPoint(RangePermissionPoint.Edit, false)` | Works                             | Blocked there  | Works in the unprotected column | Blocked     |
| Cancel `BeforeSheetEditStart`                                                       | Not tested                        | Blocked        | Works                           | Not tested  |

```ts
const rule = await ws.getRange('B1:F20').getRangePermission().protect({ name: 'locked' });
await rule.setPoint(univerAPI.Enum.RangePermissionPoint.Edit, false); // on the rule, not on getRangePermission()
```

### Inferences

- `protect()` alone is not enough: before `setPoint(Edit, false)` the current user, who owns the rule, could still type in the range (own test).
- Cancelling `BeforeSheetEditStart` only stops typing. The Delete key still cleared a cell (own test), so it is not real read-only.
- Writing to a cell by API while read-only opens a modal "Alert: The range is protected..." that blocks all clicks, including row selection, until dismissed (own test, screenshot checked). Avoid API writes in that mode, or toggle editing around them.
- If users must sort and tick rows but not edit data, no single switch does it. Options are to toggle `setEditable(true)` around a host-triggered sort, or to sort in the host and reload the data.

### Gaps

- Sort and filter from the UI menus in read-only mode were not tested here.

## 8. Known bugs and gaps

### Takeaway

Reading the selection is solid in 1.7.0, but deselecting rows is weak: a user cannot un-pick one row with Ctrl/Cmd, and clicking an already selected row header does nothing.

### Cited Findings

- [#7060](https://github.com/dream-num/univer/issues/7060) (open, 2026-06-11), "Ctrl+ Multiple selection problem". Per its proposed fix, [PR #7437](https://github.com/dream-num/univer/pull/7437) (open), "Delete selected row" removes only the last range, and Ctrl+clicking a cell stacked duplicate ranges.
- [#3994](https://github.com/dream-num/univer/issues/3994) (open, 2024-11-07) and [#6075](https://github.com/dream-num/univer/issues/6075) (open, 2025-11-03): the built-in delete handles only the last of several non-adjacent selected rows.
- [#3951](https://github.com/dream-num/univer/issues/3951) (open, 2024-11-05) asks for a way to get all selected ranges. `getActiveRangeList()` now covers it, though the issue was never closed.
- [#2568](https://github.com/dream-num/univer/issues/2568) (open, 2024-06-20): duplicate ranges when Ctrl-clicking cells.
- [#4414](https://github.com/dream-num/univer/issues/4414) (closed as completed, 2025-01-15): `onSelectionChange` fired twice in 0.5.2.
- [#8641](https://github.com/dream-num/univer/issues/8641) (open, 2026-12-20): the sheet can stop accepting pointer input after a specific formula-editing action. Reported on 1.5.0 and 1.6.3, with the code path unchanged in 1.7.0-alpha.2.
- [#8415](https://github.com/dream-num/univer/issues/8415) (closed as not planned, 2026-11-26): with the desktop UI on a touchscreen, a drag selects instead of scrolling.
- Header clicks return early if the row is already selected. — [selection-render.service.ts L152](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/services/selection/selection-render.service.ts#L152)

### Inferences

- Own test of that early return, with rows 3, 5 and 7 selected: Cmd-clicking row 5 again did not remove it, and a plain click on row 5 did not reduce the selection to row 5. The user must click elsewhere first. `RowHeaderClick` still fires in some of these cases but not all, so it is not a dependable toggle signal on its own.
- Cells behave better: Cmd-clicking a selected _cell_ does remove it in 1.7.0 (own test), so the duplicate-range part of #7060 and #2568 looks fixed for that simple case.
- On macOS, Ctrl-click counts as a context-menu gesture and replaced the selection (own test).
- If users need to tick and untick rows freely, the approaches in section 6 are safer than the native selection.

### Gaps

- Issue lists came from GitHub search on several terms, so other relevant issues may exist.
