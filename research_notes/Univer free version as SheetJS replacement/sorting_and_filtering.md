# Sorting and filtering in the free version of Univer Sheets

Version checked: **1.7.0**, published to npm on 2026-12-23 (the day of this research). Docs pages still say "Documentation version 1.6.3".

How facts were checked:

- **[Source code]** links point at the `v1.7.0` tag on GitHub.
- **[Own test]** marks results from running the published 1.7.0 npm packages headless in Node (no browser, no `@univerjs-pro` package, no licence key). Each was run once. The UI itself was NOT opened in a browser; UI statements come from source code.

## 1. Is sorting free, and which packages provide it?

### Takeaway

Yes. Column sorting is in the open-source packages under Apache-2.0, with no licence key and no Pro dependency.

### Cited Findings

- `@univerjs/sheets-sort` (logic + API): version 1.7.0, licence Apache-2.0, depends only on `@univerjs/core`, `engine-formula`, `sheets` — [npm](https://registry.npmjs.org/@univerjs/sheets-sort/latest)
- `@univerjs/sheets-sort-ui` (menus, dialog): 1.7.0, Apache-2.0 — [npm](https://registry.npmjs.org/@univerjs/sheets-sort-ui/latest)
- `@univerjs/preset-sheets-sort` (bundle of the two above): 1.7.0, Apache-2.0 — [npm](https://registry.npmjs.org/@univerjs/preset-sheets-sort/latest)
- Sort is not part of the core preset: `@univerjs/preset-sheets-core` does not list sheets-sort, sheets-filter or sheets-table as dependencies, so each is an extra install — [npm](https://registry.npmjs.org/@univerjs/preset-sheets-core/latest)
- The sort docs page installs only `@univerjs/preset-sheets-sort` with `@univerjs/preset-sheets-core` and has no Pro or licence note — [Univer docs, Sorting](https://docs.univer.ai/guides/sheets/features/sort)
- The repository licence is Apache-2.0 — [LICENSE](https://github.com/dream-num/univer/blob/v1.7.0/LICENSE)
- [Own test] Sort, filter and tables all ran with only `@univerjs/*` packages installed.

### Inferences

- By contrast, real Pro features are recognisable by the `@univerjs-pro/` scope (pivot tables, slicers, import/export, filter views).

### Gaps

- None material.

## 2. What sorting can do (UI, API, behaviour)

### Takeaway

Single and multi-column sorting, ascending and descending, works from the toolbar, right-click menu, filter dropdown and a custom sort dialog, and from code. There is no built-in "click the column header to sort" as in a data grid. A sort physically moves the data, so carry a row ID in a column or in the cell's `custom` data.

### Cited Findings

**UI entry points**

- Ribbon (Data group) and right-click menu on cells both offer: ascending, expand ascending, descending, expand descending, custom sort. No header-click entry is registered — [menu schema](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort-ui/src/menu/schema.ts)
- "Expand" variants grow the selection to the surrounding contiguous data first; the sort column is the active cell's column — [sort UI service](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort-ui/src/services/sheets-sort-ui.service.ts)
- With both sort and filter installed, ascending/descending buttons are also placed inside the filter dropdown of each header cell. They leave the header row out of the sort — [EmbedSortBtn](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort-ui/src/views/EmbedSortBtn.tsx)
- The custom sort dialog supports several columns in priority order (drag to reorder), each asc/desc, and a checkbox "First row does not participate in sorting" (off by default) — [CustomSortPanel](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort-ui/src/views/CustomSortPanel.tsx)
- The free `sheets-ui` package emits `ColumnHeaderClick` with `worksheet`, `workbook`, `column` (this is the A/B/C letter header) — [UI events source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/facade/f-event.ts)
- `FWorksheet.customizeColumnHeader(cfg)` exists in the free UI package for changing the column headers — [sheets-ui facade](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/facade/f-worksheet.ts)

**API**

- `FRange.sort(column: SortColumnSpec | SortColumnSpec[]): FRange`, where `SortColumnSpec = { column: number; ascending: boolean } | number`. Column index is relative to the range. Multi-column: pass all in one array — [source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/facade/f-range.ts)
- `FWorksheet.sort(colIndex: number, asc = true): FWorksheet` sorts the whole sheet from row 0 with `hasTitle: false` — [source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/facade/f-worksheet.ts)
- Neither API method has a header option; both pass `hasTitle: false`. [Own test] `FWorksheet.sort(1)` moved the header row down among the data. Use `getRange('A2:C13').sort(...)` to leave the header out.
- [Own test] Multi-column sort (column 0 asc, column 1 desc) gave the right order.
- Events: `SheetBeforeRangeSort` (set `params.cancel = true` to stop it) and `SheetRangeSorted`. Both carry `workbook`, `worksheet`, `range`, `sortColumn: {column, ascending}[]` — [source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/facade/f-event.ts)
- Custom comparators: not in the public Facade API, but the exported `SheetsSortService.registerCompareFn(fn)` puts your function ahead of the default; return `null` to fall through — [source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/services/sheets-sort.service.ts). [Own test] It worked, reached through the injector (`univer.__getInjector()`), which is internal. The function applies to every sort, not one column.

**Sort order**

- Numbers, then text, then logical values, then errors; blanks last in both directions; text is case-insensitive and ignores `-` and `'` — [Univer docs, Sort order](https://docs.univer.ai/guides/sheets/features/sort)
- Text sorting by locale collation arrived in 1.6.2 (2026-11-25) — [release notes](https://github.com/dream-num/univer/releases/tag/v1.6.2)

**Data is physically reordered**

- The sort rewrites the cell matrix: each cell in the range is cloned from its old row to its new row — [reorder mutation](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/commands/mutations/reorder-range.mutation.ts)
- Only columns inside the sorted range move. Row-level data (row `custom` metadata) is not touched by that mutation (same source). [Own test] After a sort, cell `custom` data (`{rowId: 'r5'}`) moved with its cell, while row metadata stayed on the old row index.
- A user also reported row metadata staying put after sorting — [comment on issue #7807](https://github.com/dream-num/univer/issues/7807)
- [Own test] Undo restored the original order.
- [Own test] The old-to-new mapping is readable: listen to `univerAPI.Event.CommandExecuted` for id `sheet.mutation.reorder-range`; `params.order` is `{ newRow: oldRow }`, e.g. `{"1":5,"2":3,"3":1,"4":4,"5":2}`. This is an internal command id, not a documented event.

### Inferences

- A grid-like "click header to sort" can be built by listening to `ColumnHeaderClick` and calling `range.sort()`. Not tested in a browser; the sort arrow and asc/desc toggle state would be yours to build.
- There is no "clear sort / back to original order" command. Options: undo, keep a hidden original-index column and sort by it, or replay `params.order`.
- Safest row identity: a hidden ID column inside the sorted range, or `custom` on a cell. Do not use the row index or row metadata.

### Gaps

- Not confirmed in a browser: exact look of menus, or that header-click sorting feels right.

## 3. Is filtering free, and what can it do?

### Takeaway

Yes, filtering is free (Apache-2.0). It supports filtering by value, by condition and by colour on several columns at once. Limit: one ordinary filter range per sheet; use tables for more.

### Cited Findings

**Packages**

- `@univerjs/sheets-filter`, `@univerjs/sheets-filter-ui`, `@univerjs/preset-sheets-filter`: all 1.7.0, Apache-2.0, only `@univerjs/*` dependencies — [npm filter](https://registry.npmjs.org/@univerjs/sheets-filter/latest), [npm filter-ui](https://registry.npmjs.org/@univerjs/sheets-filter-ui/latest), [npm preset](https://registry.npmjs.org/@univerjs/preset-sheets-filter/latest)
- **PRO ONLY: "filter views"** (named/saved or per-session views that do not affect other people), in `@univerjs-pro/sheets-filter-view` and `-ui`, new in 1.7.0 — [1.7.0 release notes, "Named and session-local filter views in Sheets (Pro)"](https://github.com/dream-num/univer/releases/tag/v1.7.0). Ordinary filters do not need them.

**UI**

- A Filter toolbar button (shortcut Ctrl/Cmd+Shift+L) toggles the filter. One cell selected: expands to surrounding data. One row selected: expands downwards — [filter commands](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/commands/commands/sheets-filter.command.ts), [shortcut](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter-ui/src/controllers/sheets-filter.shortcut.ts)
- The panel has three tabs: by values, by colours, by conditions — [SheetsFilterPanel](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter-ui/src/views/components/SheetsFilterPanel.tsx)
- Conditions: none; is empty / not empty; text contains, does not contain, starts with, ends with, equals; number greater than, greater or equal, less than, less or equal, equal, not equal, between, not between; custom (two conditions joined by AND/OR) — [conditions.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter-ui/src/models/conditions.ts)
- No date-specific conditions in the ordinary filter (same source). Dates are handled in the by-values tab, grouped as a year > month > day tree — [generate-filter-values](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter-ui/src/worker/generate-filter-values.service.ts). Tables do have date conditions (section 6).
- A PR to store real date groups in the filter is still open — [PR #8559](https://github.com/dream-num/univer/pull/8559)

**API**

- `FRange.createFilter(): FFilter | null` (null if the sheet already has a filter), `FRange.getFilter()`, `FWorksheet.getFilter()` — [f-range](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/facade/f-range.ts), [f-worksheet](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/facade/f-worksheet.ts)
- `FFilter` methods — [f-filter](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/facade/f-filter.ts):
  - `getRange()`, `remove()`
  - `setColumnFilterCriteria(column, criteria)`, `getColumnFilterCriteria(column)`, `removeColumnFilterCriteria(column)`, `removeFilterCriteria()`
  - `getFilteredOutRows(): number[]`
  - `column` is the absolute sheet column index, not relative to the filter range.
- Criteria shape — [types.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/models/types.ts):
  - by value: `{ colId, filters: { filters: string[], blank?: true } }`
  - by condition: `{ colId, customFilters: { and?: 1, customFilters: [{ val, operator }] } }`, at most two conditions; operators `equal`, `notEqual`, `greaterThan`, `greaterThanOrEqual`, `lessThan`, `lessThanOrEqual`. Text matching uses `*` wildcards.
  - by colour: `{ colId, colorFilters: { cellFillColors?, cellTextColors? } }`
- By-value filters compare against the cell's text as returned by `getCell` — [filter-model](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/models/filter-model.ts)
- Events: `SheetBeforeRangeFilter` (cancellable), `SheetRangeFiltered` (both carry `col`, `criteria`), `SheetBeforeRangeFilterClear` (cancellable), `SheetRangeFilterCleared` — [f-event](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/facade/f-event.ts)

**Limits on ranges**

- One ordinary filter per sheet: the set-range command returns false if a filter model already exists — [filter commands](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/commands/commands/sheets-filter.command.ts). [Own test] A second `createFilter()` returned `null`.
- [Own test] Criteria on two columns at once worked (rows must pass both).

**Reading which rows are visible**

- [Own test] `getFilteredOutRows()` returns hidden row indexes and is already up to date inside the `SheetRangeFiltered` handler.
- Gotcha: it sorts as text, not numbers, because the code calls `.sort()` with no comparator — [f-filter](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/facade/f-filter.ts). [Own test] Returned `[1,10,12,2,3,...]`. Sort it yourself with `(a, b) => a - b`.
- There is no Facade method for "visible rows". [Own test] `isRowHidden`, `isRowFiltered`, `getVisibleRows`, `isRowVisible` do not exist on `FWorksheet`.
- [Own test] `fWorksheet.getSheet()` returns the core worksheet, where `getRowVisible(row)`, `isRowFiltered(row)` and `getRangeFilterRows(range)` work — [core worksheet.ts](https://github.com/dream-num/univer/blob/v1.7.0/packages/core/src/sheets/worksheet.ts)
- [Own test] `getRange(...).getValues()` still includes hidden rows, so remove filtered-out rows yourself.

### Inferences

- Visible rows = rows in the filter range minus `getFilteredOutRows()`. For "selected rows that are visible", intersect the selection with this.
- By-value filters probably need the displayed (formatted) text, e.g. `'1,234.00'` rather than `1234`, when number formatting is active. Derived from code, not tested.

### Gaps

- How well the filter dropdown performs in a browser with a very large number of distinct values was not measured.

## 4. How sort and filter interact with each other, read-only mode, formulas and merged cells

### Takeaway

Filtering works on a non-editable workbook. Sorting does not: it needs edit permission. To get "cells locked but sortable", keep the sheet's Edit permission on and turn off only `SetCellValue`.

### Cited Findings

**Sort + filter**

- Sort skips filtered-out and hidden rows; only visible rows are reordered — [sort command](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/commands/commands/sheets-sort.command.ts). [Own test] Confirmed: hidden rows stayed in place. So when the filter is cleared, the full list may no longer look sorted.

**Permissions**

- Sort requires `WorkbookEditablePermission`, `WorksheetEditPermission`, `WorksheetSortPermission` and edit rights on any protected range — [Univer docs, Permission Control](https://docs.univer.ai/guides/sheets/features/core/permission); enforced for API calls too — [PR #8351, merged 2026-11-20](https://github.com/dream-num/univer/pull/8351)
- Filter requires only the Filter and View permissions. A code comment says "Filtering is allowed without workbook edit permission" — [filter menu source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter-ui/src/menu/sheets-filter.menu.ts), [filter permission controller](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/controllers/sheets-filter-permission.controller.ts)

[Own test] results on 1.7.0:

| Setting                                                               | Cell edits | Sort        | Filter  |
| --------------------------------------------------------------------- | ---------- | ----------- | ------- |
| `fWorkbook.setEditable(false)`                                        | blocked    | blocked     | works   |
| `getWorkbookPermission().setMode('viewer')` or `'commenter'`          | not tested | blocked     | works   |
| Worksheet `protect()` + `setMode('readOnly')`                         | not tested | blocked     | blocked |
| Worksheet `protect()` + `setMode('filterOnly')`                       | not tested | **blocked** | works   |
| Worksheet `protect()` + `setPoint(SetCellValue, false)`, Edit left on | blocked    | **works**   | works   |

- `filterOnly` is described in the source as "Can only filter/sort" — [f-worksheet-permission](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/permission/f-worksheet-permission.ts), but it leaves Edit off and the sort check needs Edit, so sort does nothing.
- [Own test] A blocked `sort()` through the API does not throw, and `SheetRangeSorted` still fires even though nothing moved. Do not treat that event as proof of a sort.

**Formulas**

- Formulas are rewritten for their new row (fixed in Oct 2026) — [issue #7807, closed](https://github.com/dream-num/univer/issues/7807), [PR #7852](https://github.com/dream-num/univer/pull/7852). [Own test] `=B2*10` became `=B1*10` and still used its own row's value. Relative references to other rows shift too, and one became `#REF!`.
- The menu refuses ranges with array formulas ("cannot be sorted") — [sort UI service](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort-ui/src/services/sheets-sort-ui.service.ts)

**Merged cells**

- The menu refuses to sort unless merged cells are all the same size and fill the range — [sort service](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/services/sheets-sort.service.ts)
- The API skips that check. [Own test] With one merged pair in the range, `FRange.sort()` silently did nothing.

### Inferences

- For a read-only viewer that still needs sorting, alternatives are: the `SetCellValue=false` setup above; briefly enable editing in code, sort, and disable again; or sort your own data and reload the sheet.
- Leaving Edit on with only `SetCellValue` off may leave other edits open (style, insert/delete rows). Each has its own permission point to switch off.

### Gaps

- The permission table was tested headless. How the editor, menus and error messages behave in the browser under each setting is not verified.

## 5. Open bugs, limitations and performance

### Takeaway

Few issues are open. Most past sort/filter bugs are fixed, several only in Oct-Dec 2026, so use a current version. The one visible bug still in 1.7.0 is that extra conditions cannot be deleted in the custom sort dialog.

### Cited Findings

**Open as of 2026-12-23**

- [#4830](https://github.com/dream-num/univer/issues/4830) feature request: pick one row and filter from there down. The only open issue labelled `scope:filter`. (1.7.0 code already expands a single-row selection downwards, see section 3.)
- [#8623](https://github.com/dream-num/univer/issues/8623) mobile cell menu shows Sort but omits Copy, Cut, Paste.
- [PR #8282](https://github.com/dream-num/univer/pull/8282) (not merged): the delete button in custom sort is hidden when more than one condition exists. The wrong condition is still in the [1.7.0 source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort-ui/src/views/CustomSortPanel.tsx) (`{!showDelete && <DeleteEmptyIcon />}`).
- [PR #8360](https://github.com/dream-num/univer/pull/8360) (not merged): sorting from a table's dropdown needs the sort plugin registered too. Install both presets.
- [PR #8633](https://github.com/dream-num/univer/pull/8633) (not merged): stale criteria after moving a column out of a filter.
- [PR #8315](https://github.com/dream-num/univer/pull/8315) (not merged) says clearing criteria on an inactive sheet clears the active one instead. [Own test] This did NOT reproduce through `FFilter.removeFilterCriteria()` on 1.7.0.

**Closed, worth knowing**

- [#8548](https://github.com/dream-num/univer/issues/8548) and [#6629](https://github.com/dream-num/univer/issues/6629): the blue border around the filter range cannot be turned off. Closed as working as intended.
- [#6488](https://github.com/dream-num/univer/issues/6488): with many merged cells, filtering 10,000 rows took over 10 seconds on 0.15.0. Closed Jan 2026; fixed by [PR #6504](https://github.com/dream-num/univer/pull/6504).
- [#5952](https://github.com/dream-num/univer/issues/5952): sluggish horizontal scroll after filtering to few rows (0.10.4). Closed; maintainers could not reproduce it. The earlier [#3369](https://github.com/dream-num/univer/issues/3369) (about 5,000 rows) was closed as completed in Sept 2024, though a commenter still saw it in 0.10.4.
- [#6292](https://github.com/dream-num/univer/issues/6292): filter changes recalculated all formulas. Closed as not planned; a maintainer said the worker was not actually enabled.
- [#7757](https://github.com/dream-num/univer/issues/7757): new rows added below a filter were not filtered. Fixed Sept 2026.
- [#8229](https://github.com/dream-num/univer/issues/8229): TRUE/FALSE and errors sorted as text. Fixed Nov 2026.
- [#4660](https://github.com/dream-num/univer/issues/4660): formula cells sorted by formula text instead of result (0.6.0). Closed May 2025.

**Performance**

- 1.7.0 skips row-filter checks during layout when no filter is active; the PR measured about 66-71 ms per layout recalculation on a 1,048,576-row sheet before the change — [PR #8533](https://github.com/dream-num/univer/pull/8533)
- [Own test] Headless, 3 columns, plain values, one run on a Mac: 10,000 rows sorted in 28 ms and filtered in 29 ms; 100,000 rows sorted in 164 ms and filtered in 158 ms. No rendering, formulas or merged cells.

### Inferences

- Plain-data sort/filter logic is unlikely to be the bottleneck up to 100,000 rows; rendering, formulas, styles and merged cells matter more.

### Gaps

- No official published limits for sort/filter row counts were found.
- No browser performance measurement was made.

## 6. Tables (`sheets-table`): free? Do they add header filter/sort buttons?

### Takeaway

Tables are free (Apache-2.0) and are the closest thing to a data grid: each header cell gets a dropdown with sort ascending/descending and filters. Several tables per sheet can each be filtered separately.

### Cited Findings

- `@univerjs/sheets-table`, `@univerjs/sheets-table-ui`, `@univerjs/preset-sheets-table`: 1.7.0, Apache-2.0 — [npm table](https://registry.npmjs.org/@univerjs/sheets-table/latest), [npm table-ui](https://registry.npmjs.org/@univerjs/sheets-table-ui/latest), [npm preset](https://registry.npmjs.org/@univerjs/preset-sheets-table/latest)
- Tables used to be Pro and were later open-sourced; older posts calling them Pro are out of date — [maintainer issue #8180](https://github.com/dream-num/univer/issues/8180)
- The table header dropdown has sort asc/desc buttons and filters, and keeps sort state for the button icon — [SheetTableFilterPanel](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-table-ui/src/views/components/SheetTableFilterPanel.tsx), [button states](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-table/src/util.ts)
- Table conditions are richer than the ordinary filter: dates (today, last month, this quarter, year to date, between...), numbers (including above/below, top N), text, plus manual and colour filters — [enums](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-table/src/types/enum.ts)
- API on `FWorksheet`: `addTable(name, range, id?, options?)`, `setTableFilter(tableId, column, filter)`, `resetFilter(tableId, column)`, `setTableFilterButtons(tableId, config)`, `setTableRange`, `setTableName`, `removeTable`, `getSubTableInfos`, `getTableByCell` — [f-worksheet](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-table/src/facade/f-worksheet.ts), [Univer docs, Table](https://docs.univer.ai/guides/sheets/features/table)
- There is no table sort method and no table filter/sort event in the table Facade folder (only `f-enum`, `f-workbook`, `f-worksheet`) — [facade folder](https://github.com/dream-num/univer/tree/v1.7.0/packages/sheets-table/src/facade)
- [Own test] Two tables plus one ordinary filter coexisted on one sheet, and both table filters applied independently.
- [Own test] `FFilter.getFilteredOutRows()` does NOT include rows hidden by a table filter. `fWorksheet.getSheet().getRangeFilterRows(range)` and `getRowVisible(row)` do.
- [Own test] Table names that look like cell references (`T1`) made `addTable` return `false`; `Orders` worked.
- **PRO ONLY:** slicers for tables use `@univerjs-pro/sheets-slicer` — [Univer docs, Slicers](https://docs.univer.ai/guides/sheets/features/slicer)

### Inferences

- For a data-grid feel, a table plus the sort preset is the best fit. To react to a table's sort or filter, listen to `CommandExecuted` for the underlying command ids, since no dedicated event exists.

### Gaps

- Table header buttons were not viewed in a browser.
