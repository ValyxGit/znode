# Free Univer still needs SheetJS beside it

**Yes to all three questions: free Univer sorts by column, gives you the selected rows, and filters.** But it cannot replace SheetJS, because **free Univer cannot open or save Excel or CSV files**. That feature is paid and also needs a server. In znode, SheetJS only reads and writes files, and the grid on screen is our own React code. So the real choice is which grid to use, with a file parser next to it. For lists of records, I recommend extending znode's existing tables: the code already has column filters and row tick boxes, and sorting is the main missing piece. Choose Univer if users must work in a real spreadsheet with live formulas and merged cells. It adds about **1.8 MB of compressed JavaScript**, and it draws its cells on a canvas, so a text search of the page finds nothing in them. Whichever grid you choose, upgrade SheetJS: the version in use has two high-severity security problems.

| Your question               | Answer on the free version | Main catch                                                                                   | How we know |
| --------------------------- | -------------------------- | -------------------------------------------------------------------------------------------- | ----------- |
| 1. Column-level sorting     | Yes, one or more columns   | Two toolbar sorts can break the table. There is no built-in "click the header to sort"       | Browser     |
| 2. Selected rows given back | Yes                        | You get row ranges, so a short helper must turn them into records and skip filtered-out rows | Browser     |
| 3. Filtering                | Yes, by value or condition | Value filters match the displayed text, so `37.50` works and `37.5` does not                 | Browser     |

Everything was checked on 23 December 2026 against Univer 1.7.0. **Browser** means it was run in headless Chromium on a Mac with 20 made-up invoices. **Headless** means it was run in code with no page. **Source** and **docs** mean it was only read. **Repo** means it was read in znode's own code. The free packages ran with no licence key, no watermark and no requests to other hosts, and all 33 installed Univer packages are Apache-2.0 or MIT ([browser test, section 1](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/hands_on_test.md)).

## All three features work, with a few traps

### Sorting is safe from the filter drop-down or your own button

Sorting physically moves the cells, so what matters is which cells each route moves. The safe routes keep the header in place and the rows whole.

| Way to sort                                             | What happened                                                   | Use it? |
| ------------------------------------------------------- | --------------------------------------------------------------- | ------- |
| Ascending / Descending in a column's filter drop-down   | Header stayed, rows stayed whole                                | Yes     |
| Your own button calling `getRange('A2:F21').sort(...)`  | Header stayed, rows stayed whole                                | Yes     |
| Toolbar, Custom sort, with "First row does not…" ticked | Header stayed. The box is off by default                        | Careful |
| Toolbar, Descending, one cell selected                  | Nothing sorted; an error dialog appeared                        | No      |
| Toolbar, Expand ascending, one cell selected            | **The header row moved to the bottom**                          | No      |
| Toolbar, Ascending / Descending, whole column selected  | **Only that column moved**, so amounts sat on the wrong invoice | No      |
| `worksheet.sort(3)` in code                             | **The header was sorted as data**; whole rows moved             | No      |

All rows in this table were run in a browser ([browser test, section 2](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/hands_on_test.md)). The source explains them: neither code method has a header option, and `worksheet.sort()` always starts at the first row ([source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-sort/src/facade/f-worksheet.ts)). The whole-column case is the dangerous one. It gives no warning, and in descending order the header still looks right. **Hide the toolbar and the right-click menu**, and offer only the two safe routes.

```ts
const ws = univerAPI.getActiveWorkbook()!.getActiveSheet();
ws.getRange('A2:F21').sort({ column: 3, ascending: true }); // column is relative to the range
ws.getRange('A2:F21').sort([
  { column: 2, ascending: true },
  { column: 3, ascending: false },
]); // two keys
```

Clicking a column letter does not sort. Univer has a `ColumnHeaderClick` event you could build on, but nobody has tried it here ([source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-ui/src/facade/f-event.ts)).

### Selected rows come back as ranges you convert

Clicking row numbers, Shift-click, Cmd-click, dragging and select-all all returned the right rows in the browser. This helper, copied from the test, turns the selection into records. It skips the header and filtered-out rows. The six column names are the test data's, so change them to yours. If a file can contain manually hidden rows, use `sheet.getRowVisible(i)` instead of `!sheet.isRowFiltered(i)`, because it covers both kinds.

```ts
function selectedRows(ws: FWorksheet) {
  const sheet = ws.getSheet(); // core Worksheet
  const last = ws.getLastRow();
  const rows = new Set<number>();
  for (const r of ws.getSelection()?.getActiveRangeList() ?? []) {
    const { startRow, endRow } = r.getRange();
    for (let i = Math.max(1, startRow); i <= Math.min(endRow, last); i++) if (!sheet.isRowFiltered(i)) rows.add(i);
  }
  return [...rows]
    .sort((a, b) => a - b)
    .map((i) => {
      const [id, customer, status, amount, date, _id] = ws.getRange(i, 0, 1, 6).getValues()[0];
      return { id, customer, status, amount, date, _id };
    });
}
```

**Selection events are late after load.** `SelectionChanged` did not fire for clicks up to 2.5 seconds after load, and did fire at 3.5 seconds. One research note recommends that event without mentioning the delay. The timing test settles it, and the source shows a fixed 3-second timer behind it. `workbook.onSelectionChange` did fire for an early click, and reading the selection directly was always right ([browser test, section 4](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/hands_on_test.md)). Use `onSelectionChange`, and read the selection again when the user confirms. Expect one empty call when you subscribe, and no call when your own code changes the selection ([selection tests](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/row_selection.md)).

**The selection does not follow a sort.** It stays on the same row positions, which now hold different invoices, and no selection event fires. Keep a hidden ID column inside the sorted range, store the selected IDs, and clear or re-read the selection after each sort. Row-level metadata does not move with the row, so do not keep the ID there.

**Users cannot un-pick one row** by Cmd-clicking it again. For "tick the invoices you want", a tick-box column is better. It is free, it was tested in the browser, and the ticks moved with their rows. The tick column must be inside both the sorted range and the filter range; when it was left out of the filter range, a drop-down sort left the ticks on the wrong invoices. There is no built-in "tick all" box.

### Filtering covers values and conditions

Each header cell gets a drop-down with a searchable tick list, conditions such as "contains" or "between", and sort buttons. Filters on several columns combine. The same works from code:

```ts
const filter = ws.getRange('A1:F21').createFilter()!; // null if the sheet already has a filter
filter.setColumnFilterCriteria(2, { colId: 2, filters: { filters: ['Open', 'Overdue'] } }); // by value
const hidden = new Set(filter.getFilteredOutRows()); // 0-based sheet row numbers, not in order
const visible = ws
  .getRange('A2:F21')
  .getValues()
  .filter((_, i) => !hidden.has(i + 1));
```

Here the column number counts from the start of the sheet, while in `sort()` it counts from the start of the range. An ordinary filter allows one filter area per sheet ([source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets-filter/src/commands/commands/sheets-filter.command.ts)). Sorting while a filter is on moves only the visible rows, so sort again after the filter is cleared. Univer's free Table feature adds richer date filters and several filter areas per sheet. Its logic was run headless, but its header buttons were never viewed ([sorting and filtering notes, section 6](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/sorting_and_filtering.md)). Saved "filter views" are paid ([release notes](https://github.com/dream-num/univer/releases/tag/v1.7.0)).

## Two read-only set-ups still allow sorting

If users should sort but not edit, the obvious switch fails: Univer treats a sort as an edit. The notes disagreed here. One concluded that no single switch allows sorting on a locked sheet, and another found one in a headless run. **The browser test confirmed that it works**, both from code and from the filter drop-down.

| Set-up                                                             | Sorting                            | Filtering | Row selection | Tick boxes |
| ------------------------------------------------------------------ | ---------------------------------- | --------- | ------------- | ---------- |
| `setEditable(false)` or `setReadOnly()`                            | Blocked                            | Works     | Works         | Blocked    |
| `protect()` + `setMode('readOnly')`                                | Blocked                            | Blocked   | Works         | Blocked    |
| `protect()` + `setMode('filterOnly')`                              | Blocked                            | Works     | Works         | Blocked    |
| **Value lock:** `protect()`, then turn off `WorksheetSetCellValue` | **Works**                          | Works     | Works         | Blocked    |
| **Event block:** cancel Univer's edit commands                     | **Works**                          | Works     | Works         | **Works**  |
| Lock only the data columns                                         | Only if code unlocks it for a sort | Works     | Works         | Works      |

The `filterOnly` mode is described in the source as "Can only filter/sort", yet sorting is blocked ([source](https://github.com/dream-num/univer/blob/v1.7.0/packages/sheets/src/facade/permission/f-worksheet-permission.ts)). Use the **value lock** for a read-only table where users pick rows by row number. Also turn off the style, insert and delete permissions, which stay open otherwise. Use the **event block** only when you need tick boxes, because it is a list of commands to refuse, and a command missing from the list gets through. Cancelling only the "start editing" event is not enough, since the Delete key still cleared a cell. Both recipes are in [section 6 of the browser test](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/hands_on_test.md).

Do not treat the "sorted" event as proof. In the headless run, a sort blocked by permissions raised no error and still fired `SheetRangeSorted`. A sort you cancel yourself behaves differently: it throws an error, so wrap it in a `try`/`catch`.

## Opening and saving files still needs a parser

Univer's pricing page says Office file conversion "is part of the commercial Server SDK, not the open-source edition" ([docs](https://univer.ai/pricing)). The browser test agrees: the only save method found returns Univer's own JSON. Paying would not remove the need for a server ([docs](https://docs.univer.ai/server/import-export)). **Avoid `@univerjs/preset-sheets-advanced`.** Its name looks free, but it pulls in 26 paid packages ([npm](https://www.npmjs.com/package/@univerjs/preset-sheets-advanced)). A maintainer said in November 2026 that import and export is on a list of features that could become open source, with no date ([issue #8180](https://github.com/dream-num/univer/issues/8180)).

The free route is SheetJS plus a small converter. A converter of about 35 lines loaded .xlsx, .xls and .csv files into Univer in the browser. A 10,000-row file converted in 115 ms, then sorted in 163 ms and filtered in 40 ms ([browser test, section 7](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/hands_on_test.md)). Exporting values back to Excel also worked, without styles or formulas.

That converter is a starting point. It does not carry fonts, colours, borders, images or charts. It also ignores hyperlinks, which znode's grid follows today. It turned CSV dates into numbers with a wrong time part; znode's current reader avoids this by keeping CSV text as it is, so keep that behaviour (repo: `spreadsheetFile.ts`). Ready-made community converters exist but are immature, and the two whose link code was read store links in a form Univer 1.7.0 probably will not recognise (source, not run) ([file import notes](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/licensing_and_file_import.md)).

## The choice is between three grids

| Option                                 | Sort, filter, selected rows                                           | Download added (gzip)                | Choose it when                                                      |
| -------------------------------------- | --------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------- |
| **A. Free Univer + SheetJS**           | All three, with the traps above                                       | About 1,830 KiB                      | Users must edit a real spreadsheet: formulas, merged cells, formats |
| **B1. TanStack Table + SheetJS**       | All three as logic; you draw the interface                            | About 30 KiB, with its scroll helper | You need richer sorting or filtering but want to keep our own look  |
| **B2. AG Grid Community + SheetJS**    | All three with ready-made menus; the tick-list filter is paid         | About 309 KiB                        | You want a finished data grid quickly                               |
| **C. Extend znode's tables + SheetJS** | Filters and tick boxes exist; add sorting, and return the picked rows | Close to nothing                     | Users look through records and pick some                            |

The sizes were measured by building each library, but **only Univer was run**. TanStack and AG Grid features come from their docs ([TanStack](https://tanstack.com/table/latest/docs/framework/react/guide/row-selection), [AG Grid](https://www.ag-grid.com/react-data-grid/community-vs-enterprise/)).

**Option C is my pick for lists of records**, and it is closer than it looks. `ResultsTable` has search and column filters. The table part underneath it, `DataTableBase`, already supports row tick boxes with "select all", and `RecipientReview` uses them. What is missing is sorting, plus passing the picked rows out of `ResultsTable`. The `Spreadsheet` grid needs more work, because it has none of the three today. One thing to plan for: both components hold cell text, not numbers, so sorting amounts or dates correctly needs the real values as well (repo).

**Option B1 is the next step up** if you need sorting on several columns or more kinds of filter than you want to write. Selection there returns row objects, so the position problems of a spreadsheet do not arise.

**Option A makes sense only for real spreadsheet work.** Its download is about 60 times TanStack's, and small files took about half a second to appear. znode builds with `minify: false`, so the real figure would be higher than this minified one unless that changes. Load it only when a sheet is opened. Univer's styles also reset scrollbar styling across the whole page, and znode ships all its CSS as one file, so every host page would get that rule ([stylesheet](https://unpkg.com/@univerjs/preset-sheets-core@1.7.0/lib/index.css)). Cell text does not exist in the page: a text search for a visible cell found nothing, and the accessibility tree had no grid, rows or cells ([integration notes](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/integration_and_alternatives.md)). Our current grid does expose them. For the same reason, znode's unit tests could not draw Univer, so its tests would have to run in a browser. Releases are also fast, with seven minor versions in the three months since 1.0, most with breaking changes ([releases](https://github.com/dream-num/univer/releases)). Pin an exact version. These tests cover 1.7.0 only, so re-run them on any other.

Of the other grids checked from docs, FortuneSheet is the only one found with a free plugin that opens Excel files. It lists .xlsx and .csv but not .xls, and its last release was in November 2025 ([README](https://github.com/ruilisi/fortune-sheet#readme)). The rest have a blocking gap: Handsontable is paid for commercial use, RevoGrid charges for row selection, the current react-data-grid needs React 19, Glide Data Grid leaves sorting and filtering to you, Jspreadsheet's free edition lacks multi-column filters, IronCalc has not released sorting or filtering, and x-spreadsheet has had no release since 2021 ([comparison with sources](../research_notes/Univer%20free%20version%20as%20SheetJS%20replacement/integration_and_alternatives.md)).

## Upgrade SheetJS now, whichever grid you choose

znode uses `xlsx` 0.18.5 to read files that users upload, so both problems below apply.

| Advisory                                                            | Severity   | Problem                                                                     | Fixed in |
| ------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------- | -------- |
| [CVE-2023-30533](https://github.com/advisories/GHSA-4r6h-8v6p-xvw6) | High (7.8) | Prototype pollution: a crafted file can alter the page's JavaScript objects | 0.19.3   |
| [CVE-2024-22363](https://github.com/advisories/GHSA-5pgg-2g8v-p4x9) | High (7.5) | Regular-expression denial of service: crafted text can make the parser hang | 0.20.2   |

The npm registry still offers only 0.18.5. The fixed version, **0.20.3, comes from SheetJS's own site** ([SheetJS install docs](https://docs.sheetjs.com/docs/getting-started/installation/frameworks)):

```sh
npm rm --save xlsx
npm i --save https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
```

**This will fail in our set-up at first.** npm 12 blocks installs from a web address by default ([npm docs](https://docs.npmjs.com/cli/v12/using-npm/config)). This machine and `amplify.yml` both use npm 12.2.2, and the project has no `.npmrc` that allows it. There are two ways through. You can keep a copy of the package file in the repository and install from that, which SheetJS recommends and npm allows by default. Or you can add `allow-remote=root` to a project `.npmrc`. The npm package `@e965/xlsx` also carries 0.20.3, but a third party publishes it. Nobody has tried 0.20.3 with znode's code yet, so run the Spreadsheet tests after the upgrade.

## What has not been tested

| Not tested                                  | Why it matters                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------ |
| A real Module Federation build with Univer  | This is how zoolander loads znode. Only plain Vite and esbuild builds were run |
| Real customer Excel files                   | Only files made for the test were loaded                                       |
| Large-file speed                            | The biggest test had 10,000 rows. Nothing near znode's 15 MB limit was tried   |
| Safari, Firefox, Windows and touch          | Every run was Chromium on a Mac                                                |
| An actual screen reader                     | Only the accessibility tree was inspected                                      |
| TanStack Table, AG Grid and other grids     | Sizes were measured, features only read in docs                                |
| Univer's right-click sort and colour filter | Seen on screen, never used                                                     |

## Conclusion

The question that decides this is what users do with the file. If they look, narrow down and pick, they need a table of records, where a row keeps its identity when it moves. If they calculate and edit, they need a spreadsheet, and free Univer is a capable one. Most of the traps in this report come from using a spreadsheet for the first job.

If you do choose Univer, first build one small card with a real customer file inside zoolander. That would settle the Module Federation build, the converter and the loading time together, before the rest of the work starts.
