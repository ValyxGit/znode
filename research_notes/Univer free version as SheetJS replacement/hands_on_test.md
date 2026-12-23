# Hands-on test of the free Univer Sheets packages (1.7.0)

Tested 2026-12-23 on macOS, headless Chromium 1248 driven by Playwright 1.64.0.

**Versions installed:** `@univerjs/presets`, `preset-sheets-core`, `preset-sheets-sort`, `preset-sheets-filter`, `preset-sheets-data-validation` all 1.7.0; `react`/`react-dom` 18.3.1; `rxjs` 7.8.2; `vite` 8.4.5; `typescript` 7.1.2; `xlsx` 0.18.5. Installed with `npm install --ignore-scripts`. `tsc --noEmit` passed (exit 0, `skipLibCheck: true`).

**How sources are written.** `[run 02]` means a script I ran; the output quoted is what it printed. Scripts are in `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/`, the app in `.../univer-poc/app/src/`, screenshots in `.../univer-poc/shots/`. That folder is temporary, so the code that matters is copied below.

**Test data:** header row + 20 made-up invoices. Columns A Invoice ID, B Customer, C Status, D Amount, E Date (serial number, shown `yyyy-mm-dd`), F `_id` (hidden row key). For tick-box tests a "Pick" column is added in A and the rest move one to the right.

## 1. Does it load with no licence key, no watermark, no console error?

### Takeaway

Yes. The free packages ran with no key, no watermark, no console message and no request to another host. No `@univerjs-pro` package was installed, and every installed Univer package is Apache-2.0 or MIT.

### Cited Findings

- Console and page errors on load: `[]`. Requests to other hosts: `[]`. Licence/watermark/trial words in the page: `[]` — [run 01](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/01-load.mjs), screenshot `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/01-load-full.png`
- The production build also loaded with an empty console and only its own HTML, CSS and one JS file — run "prod" (`tests/prod.mjs`)
- `npm ls --all | grep -c univerjs-pro` printed `0`; `node_modules/@univerjs-pro` does not exist; a search of the installed `@univerjs` files for `univerjs-pro` found nothing — local install
- Licence field of all 33 installed `@univerjs/*` packages — read from each `package.json`:
  - **MIT (2):** `icons` 1.53.0, `icons-svg` 1.53.0
  - **Apache-2.0 (31), all 1.7.0:** `core`, `data-validation`, `design`, `docs`, `docs-ui`, `drawing`, `engine-formula`, `engine-render`, `network`, `preset-sheets-core`, `preset-sheets-data-validation`, `preset-sheets-filter`, `preset-sheets-sort`, `presets`, `protocol`, `rpc`, `sheets`, `sheets-data-validation`, `sheets-data-validation-ui`, `sheets-filter`, `sheets-filter-ui`, `sheets-formula`, `sheets-formula-ui`, `sheets-numfmt`, `sheets-numfmt-ui`, `sheets-sort`, `sheets-sort-ui`, `sheets-ui`, `telemetry`, `themes`, `ui`
- A `@univerjs/telemetry` package is installed. It is described as a "Telemetry service interface" and its file is 827 bytes; no outside request was seen — `node_modules/@univerjs/telemetry/package.json`, run 01

### Set-up code (worked)

```tsx
import { useEffect, useRef } from 'react';
import { UniverSheetsCorePreset, type IUniverSheetsCorePresetConfig } from '@univerjs/preset-sheets-core';
import coreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsSortPreset } from '@univerjs/preset-sheets-sort';
import sortEnUS from '@univerjs/preset-sheets-sort/locales/en-US';
import { UniverSheetsFilterPreset } from '@univerjs/preset-sheets-filter';
import filterEnUS from '@univerjs/preset-sheets-filter/locales/en-US';
import { UniverSheetsDataValidationPreset } from '@univerjs/preset-sheets-data-validation'; // only for tick boxes
import dvEnUS from '@univerjs/preset-sheets-data-validation/locales/en-US';
import { createUniver, LocaleType, mergeLocales, type FUniver, type IWorkbookData } from '@univerjs/presets';
import '@univerjs/preset-sheets-core/lib/index.css';
import '@univerjs/preset-sheets-sort/lib/index.css';
import '@univerjs/preset-sheets-filter/lib/index.css';
import '@univerjs/preset-sheets-data-validation/lib/index.css';

export function UniverSheet({
  data,
  config,
  onReady,
}: {
  data: Partial<IWorkbookData>;
  config?: Partial<IUniverSheetsCorePresetConfig>;
  onReady?: (api: FUniver) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = document.createElement('div'); // fresh node per mount
    el.style.cssText = 'width:100%;height:100%';
    ref.current!.appendChild(el);
    const { univer, univerAPI } = createUniver({
      locale: LocaleType.EN_US,
      locales: { [LocaleType.EN_US]: mergeLocales(coreEnUS, sortEnUS, filterEnUS, dvEnUS) },
      presets: [
        UniverSheetsCorePreset({ container: el, ...config }),
        UniverSheetsSortPreset(),
        UniverSheetsFilterPreset(),
        UniverSheetsDataValidationPreset(),
      ],
    });
    univerAPI.createWorkbook(data);
    onReady?.(univerAPI);
    // setTimeout avoids a React 18 unmount warning, see section 9
    return () => {
      setTimeout(() => {
        univer.dispose();
        el.remove();
      }, 0);
    };
  }, []);
  return <div ref={ref} style={{ width: '100%', height: '100%' }} />;
}
```

Data shape passed to `createWorkbook`:

```ts
{ id: 'wb', name: 'wb', locale: LocaleType.EN_US, sheetOrder: ['s1'],
  styles: { money: { n: { pattern: '#,##0.00' } }, date: { n: { pattern: 'yyyy-mm-dd' } } },
  sheets: { s1: { id: 's1', name: 'Invoices', rowCount: 21, columnCount: 6,
    cellData: { 1: { 0: { v: 'INV-1001', t: CellValueType.STRING }, 3: { v: 37.5, t: CellValueType.NUMBER, s: 'money' } } },
    columnData: { 5: { hd: BooleanNumber.TRUE } },                         // hide the _id column
    freeze: { xSplit: 0, ySplit: 1, startRow: 1, startColumn: -1 } } } }   // freeze the header row
```

### Inferences

- `rowCount`/`columnCount` set to the data size gives a table-like grid with no empty cells around it (seen in the screenshots).

### Gaps

- Only Chromium was tested. No Safari, Firefox, touch or screen reader.

## 2. Sorting

### Takeaway

Sorting works in the free version, by API and by three UI routes. The safest is the filter drop-down's Ascending/Descending, which kept the header in place and the rows whole. The toolbar's quick sort and `worksheet.sort()` can move the header row or scramble rows. Sort events fire. A hidden id column moves with the row; row-level `custom` data does not.

### Cited Findings

**API** — [run 02](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/02-sort.mjs)

```ts
const ws = univerAPI.getActiveWorkbook()!.getActiveSheet();
ws.getRange('A2:F21').sort({ column: 3, ascending: true }); // column is relative to the range
ws.getRange('A2:F21').sort({ column: 3, ascending: false });
ws.getRange('A2:F21').sort([
  { column: 2, ascending: true },
  { column: 3, ascending: false },
]); // two keys
```

- Before: `37.5 956.5 875.5 794.5 713.5 …`. Ascending read back: `37.5 65.5 146.5 227.5 308.5 389.5 470.5 498.5 551.5 579.5 632.5 660.5 713.5 741.5 794.5 822.5 875.5 903.5 956.5 984.5`. Descending read back: the exact reverse. Screenshots `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/02-sort-asc.png` and `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/02-sort-desc.png`
- Two-key sort and date sort also gave the right order; one `undo()` undid the last sort — run 02
- **Trap:** `ws.sort(3)` (the worksheet method) sorts the header as data. `Invoice ID` ended up last in column A. Use `getRange('A2:…').sort(...)` — run 02; the source hard-codes `hasTitle: false` and `startRow: 0` (`node_modules/@univerjs/sheets-sort/lib/es/facade.js`)

**Events** — run 02

```ts
univerAPI.addEvent(univerAPI.Event.SheetRangeSorted, ({ range, sortColumn }) => {});
// got: "A2:F21", [{"column":3,"ascending":true}]
univerAPI.addEvent(univerAPI.Event.SheetBeforeRangeSort, (p) => {
  p.cancel = true;
}); // cancels
```

- Cancelling an API sort throws `Error: SortRangeCommand canceled.`, so the caller needs a try/catch — run 02

**Does metadata move with the row?** After an ascending sort — run 02

| Sheet row | Invoice  | Hidden `_id` cell | Cell `custom.rowId` | Row `custom.rowId` |
| --------- | -------- | ----------------- | ------------------- | ------------------ |
| 2         | INV-1001 | row-1             | row-1               | row-1              |
| 3         | INV-1013 | row-13            | row-13              | **row-2 (wrong)**  |
| 4         | INV-1012 | row-12            | row-12              | **row-3 (wrong)**  |

- Hidden column and cell `custom` move. `rowData[].custom` stays at its old position — run 02
- Reading `custom` through the API logs a console warning each time: `[Facade]: The sheets custom field is not recommended for external use. Use it at your own risk.` — run 02

**UI routes**

- **Filter drop-down (header icon):** has Ascending and Descending buttons. With the filter on `A1:F21` it sorted `A2:F21`; header stayed, all rows matched the originals — [run 05b](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/05b.mjs), `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/05b-panel-sorted-desc.png`
- **Toolbar, Data tab:** Ascending, Expand ascending, Descending, Expand descending, Custom sort — run 03, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/03-toolbar-sort-menu.png`. Problems seen (run 03, run 03c):
  - One cell selected + Descending: nothing sorted, dialog "The selected range has only one row and cannot be sorted."
  - One cell selected + Expand ascending: sorted `A1:F21`, so the **header row moved to the bottom** (`/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/03c-expand-asc.png`)
  - Whole column selected + Ascending or Descending: sorted `D1:D21` only, so **amounts no longer matched their invoices**, with no warning
  - Custom sort has a "First row does not participate in sorting" tick box; ticked, the header stayed (run 03d, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/03d-custom-sort-header.png`)
- **Right-click menu:** has a Sort entry with a submenu — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/03b-context-menu.png`

### Inferences

- Hide the toolbar and context menu and let users sort only from the filter drop-down or from our own buttons that call `getRange(...).sort()`.
- Use a hidden `_id` column as the row key.

### Gaps

- Clicking a column letter does not sort; I found no built-in click-to-sort header. A `ColumnHeaderClick` event exists but I did not build on it.
- The right-click Sort submenu was seen but its items were not clicked.

## 3. Filtering

### Takeaway

Filtering works in the free version by API and by the header drop-down, by value, by colour and by condition. Filter events fire. Values in a value filter must be the **displayed** text, not the raw value.

### Cited Findings

All from [run 04](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/04-filter.mjs) unless noted.

```ts
const filter = ws.getRange('A1:F21').createFilter()!; // null if the sheet already has a filter
filter.setColumnFilterCriteria(2, { colId: 2, filters: { filters: ['Open', 'Overdue'] } }); // by value
const op = univerAPI.Enum.CustomFilterOperator;
filter.setColumnFilterCriteria(3, {
  colId: 3,
  customFilters: {
    and: 1,
    customFilters: [
      { val: 500, operator: op.GREATER_THAN },
      { val: 900, operator: op.LESS_THAN_OR_EQUAL },
    ],
  },
}); // by condition
const hidden = new Set(filter.getFilteredOutRows()); // 0-based sheet row numbers, not in order
const visible = ws
  .getRange('A2:F21')
  .getValues()
  .filter((_, i) => !hidden.has(i + 1));
filter.removeColumnFilterCriteria(2);
filter.removeFilterCriteria();
filter.remove();
```

- Status in (Open, Overdue): 13 rows visible, 7 hidden (INV-1001, 1004, 1007, 1010, 1013, 1016, 1019). `getFilteredOutRows()` returned `[1, 10, 13, 16, 19, 4, 7]` (text order, so sort it if order matters)
- Plus 500 < Amount <= 900: visible were INV-1003, 1005, 1006, 1017, 1018 — screenshot `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/04-filter-both.png`
- Text pattern `customFilters: [{ val: '*Ltd*' }]` kept the four Acorn Ltd rows
- **Displayed text only:** `['37.50']` matched the 37.50 row, `['37.5']` matched none. `['2025-01-01']` matched, raw `['45658']` matched none
- Operators: equal, notEqual, greaterThan, greaterThanOrEqual, lessThan, lessThanOrEqual
- Events: `SheetBeforeRangeFilter` and `SheetRangeFiltered` with `{ col, criteria }` on each change (`criteria: null` when removed); `SheetBeforeRangeFilterClear` and `SheetRangeFilterCleared` on clear
- **Header drop-down:** icons in each header cell. The panel has Ascending/Descending, By values (search, tick list with counts, "Filter Only"), By colors, By conditions, Clear Filter, Cancel, Confirm. Unticking "Paid" and pressing Confirm hid the 7 paid rows and fired `SheetRangeFiltered` with `["Open","Overdue"]` — run 05b, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/05-filter-panel.png`, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/05b-applied.png`
- Conditions in the UI: Is empty, Is not empty, Text contains / does not contain / starts with / ends with / equals, Greater than, Greater than or equal to, Less than, Less than or equal to, Equal, Not equal, Between, Not between, Custom — run 05b
- **Sorting while filtered** reorders only the visible rows. Hidden rows stay where they were, so the full list is not in order once the filter is cleared — run 04

### Inferences

- If results must be fully sorted after clearing a filter, sort again on clear.

### Gaps

- "By colors" was seen but not tried.

## 4. Getting the selected rows back

### Takeaway

Yes. Row-header clicks give row ranges, and a short helper turns them into row values. With a filter on, filtered-out rows **are inside** the range and must be removed. The documented selection events do not fire for about the first 3 seconds after mount; `workbook.onSelectionChange` or reading the selection on demand does work from the start.

### Cited Findings

```ts
// Turn the current selection into row objects. Skips the header and filtered-out rows.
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
univerAPI.getActiveWorkbook()!.onSelectionChange((ranges) => {
  /* fires from the start */
});
```

From [run 06](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/06-select.mjs) unless noted:

- **One row** (header 4): `{ id: "INV-1003", customer: "Birch Co", status: "Overdue", amount: 875.5, date: 45727, _id: "row-3" }` — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/06-one-row.png`
- **Shift range** (4 to 7): INV-1003 to INV-1006 — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/06-shift.png`
- **Cmd multi-select:** ranges `4:7 ; 9:9 ; 13:13`, six rows returned — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/06-cmd.png`
- **Event payload** (`SelectionChanged`): `[{"startRow":8,"startColumn":0,"endRow":8,"endColumn":5,"rangeType":1,"unitId":"wb","sheetId":"s1"}]`, one entry per range. `rangeType` was 1 for whole rows, 0 for a cell block, 3 for select-all. `RowHeaderClick` gives `{ row }`
- Dragging over headers, dragging over cells and the select-all corner also returned the right rows
- **With a filter on**, shift from row 3 to row 9: the event range was `startRow 2, endRow 8`. Read directly it gave seven invoices, including hidden INV-1004 and INV-1007. With `isRowFiltered` it gave the five visible ones — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/06-filter-shift.png`
- **After a sort** (amount descending), headers 2 to 4 returned INV-1014, INV-1002, INV-1015, the correct top three — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/06-sorted.png`
- **The selection does not follow the rows when sorted.** It stays on the same positions, so it then covers different invoices, and no selection event fires

**Late events** — [run 06b](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/06b-timing.mjs)

- `SelectionMoveStart`, `SelectionChanged` and `SelectionMoveEnd` did not fire for clicks 0, 500, 1500 and 2500 ms after load. They fired at 3500 and 5000 ms. `RowHeaderClick` fired every time, and `getSelection()` was right every time
- Cause in the source: these events are attached only after lifecycle stage "Steady", set by a timer `STEADY_TIMEOUT = 3e3` after rendering (`node_modules/@univerjs/ui/lib/es/index.js`, `sheets-ui/lib/es/facade.js`)
- `workbook.onSelectionChange(cb)` fired for a click before that stage — [run 13](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/13.mjs)

**Click behaviour (macOS)** — run 06c

- Cmd+click on an already selected row does **not** unselect it
- A plain click on a header inside an existing multi-row selection leaves the selection unchanged
- Ctrl+click replaced the selection; only Cmd adds to it on macOS

### Inferences

- Because rows cannot be toggled off and the selection is lost in meaning after a sort, tick boxes suit "pick some invoices" better than row-header selection.
- Clear or re-read the selection on `SheetRangeSorted`.

### Gaps

- Ctrl+click on Windows/Linux not tested.

## 5. Tick-box column

### Takeaway

Works in the free version with the data-validation preset. Ticks can be read back, survive a filter and move with their rows when sorted, provided the tick column is inside the sorted range.

### Cited Findings

```ts
ws.getRange('A2:A21').setDataValidation(univerAPI.newDataValidation().requireCheckbox('1', '0').build());
const picked = ws
  .getRange('A2:G21')
  .getValues()
  .filter((r) => String(r[0]) === '1');
univerAPI.addEvent(univerAPI.Event.SheetValueChanged, (p) => p.effectedRanges.map((r) => r.getA1Notation())); // "A3"
```

- Ticked rows 3, 6, 10: read back `INV-1002/row-2 INV-1005/row-5 INV-1009/row-9`. A second click unticked (value `0`). Never-touched cells read `null` — [run 07b](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/07b.mjs)
- The tick value came back as the number `1`, not the string passed in, so compare with `String(...)` — [run 07](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/07-checkbox.mjs)
- After sorting `A2:G21`, the same three invoices were still ticked — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/07b-ticks-sorted.png`
- With Status = Open, the read-back still included the hidden ticked row INV-1009; exclude it with `getFilteredOutRows()` if only visible ticks count — run 07b
- **Trap:** with the filter on `B1:G21` (tick column left out), a drop-down sort moved the data but not the ticks. Ticks on INV-1014 and INV-1015 ended up on INV-1001 and INV-1012 — [run 12](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/12-locked.mjs). With the filter on `A1:G21` the ticks stayed on the right invoices — run 13
- **Typing into a tick-box cell** replaced its value with the text `"zzz"`; it was not rejected — run 07b, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/07b-typed.png`

### Inferences

- Pair the tick column with an edit block (section 6) so users cannot type in it.

### Gaps

- No "tick all" header box was found or tried.

## 6. Read-only cells while sorting, filtering and selecting still work

### Takeaway

Yes, but not with the obvious call. `setEditable(false)` and the read-only modes block sorting too. Two set-ups worked: (A) protect the sheet and turn off only `WorksheetSetCellValue`, or (B) cancel the edit events, which also keeps tick boxes usable.

### Cited Findings

Results from runs [08](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/08-readonly.mjs), [08b](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/08b.mjs), 09 and [09b](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/09b.mjs). "Edit" = typing, double-click edit and Delete key. Row selection worked in every mode.

| Method                                                          | Edit    | Sort by API                          | Sort in drop-down | Filter (API and UI) | Tick boxes |
| --------------------------------------------------------------- | ------- | ------------------------------------ | ----------------- | ------------------- | ---------- |
| `workbook.setEditable(false)`                                   | blocked | **blocked**                          | not tested        | works               | blocked    |
| `getWorkbookPermission().setReadOnly()`                         | blocked | **blocked**                          | not tested        | works               | blocked    |
| `protect()` + `setMode('readOnly')`                             | blocked | **blocked**                          | panel blocked     | **blocked**         | blocked    |
| `protect()` + `setMode('filterOnly')`                           | blocked | **blocked**                          | **blocked**       | works               | blocked    |
| **A.** `protect()` + `setPoint('WorksheetSetCellValue', false)` | blocked | works                                | works             | works               | blocked    |
| **B.** cancel edit events                                       | blocked | works                                | works             | works               | **works**  |
| **C.** lock data range only, `setPoint('RangeEdit', false)`     | blocked | blocked unless unlocked for the call | blocked           | works               | **works**  |

```ts
// A. Read-only table, rows picked by row header
const p = ws.getWorksheetPermission();
await p.protect(); // needed first
for (const k of [
  'WorksheetSetCellValue',
  'WorksheetSetCellStyle',
  'WorksheetInsertRow',
  'WorksheetDeleteRow',
  'WorksheetInsertColumn',
  'WorksheetDeleteColumn',
])
  await p.setPoint(k, false);
// and in the core preset config: sheets: { protectedRangeShadow: 'none' }  // else cells get grey hatching

// B. Read-only table with tick boxes
univerAPI.addEvent(univerAPI.Event.BeforeSheetEditStart, (e) => {
  e.cancel = true;
});
univerAPI.addEvent(univerAPI.Event.BeforeCommandExecute, (e) => {
  if (
    /clear-selection|\.cut|paste|auto-fill|insert-(row|col|range)|remove-(row|col)|delete-range|move-(range|rows|cols)|set-style|set-bold/.test(
      e.id,
    )
  )
    e.cancel = true;
});

// C. Data range locked, tick column free
const rule = await ws.getRange('B1:G21').getRangePermission().protect({ name: 'data' });
await rule.setPoint('RangeEdit', false);
// our own sort button:
await rule.setPoint('RangeEdit', true);
ws.getRange('A2:G21').sort({ column: 4, ascending: true });
await rule.setPoint('RangeEdit', false);
```

- Calling `setMode(...)` or `setPoint(...)` without `protect()` throws: `Error: Cannot set WorksheetEdit permission point because worksheet protection does not exist. Call protect() first.` — run 08
- `protect()` alone on a range did not block the user (`canEdit() === true`, typing went in) — run 09
- With A using only `WorksheetSetCellValue`, bold and inserting a row by API still worked; turning off the extra points above stopped both, and API sort still worked — run 09
- With clipboard access granted, paste and fill-drag changed cells in the control run but not in A or B — run 09b
- Blocked actions in A and C open an alert: "The range is protected, and you do not have edit permission. To edit, please contact the creator." It appears over the grid and must be dismissed — runs 08b, 09b. B shows nothing
- Protected cells are hatched grey by default (`/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/09b-range-lock.png`); `protectedRangeShadow: 'none'` removed it (`/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/13-recommended.png`)

### Inferences

- A is the more solid lock, since it is a permission rather than a list of commands. B depends on the list being complete.

### Gaps

- B is only as good as its pattern; commands I did not try (for example find-and-replace or drag-moving cells) may get through. Our own `setValue` calls still work in B.

## 7. Built-in .xlsx / .xls / .csv import and export

### Takeaway

None in the free packages. SheetJS plus a converter of about 35 lines loaded .xlsx, .xls and .csv into Univer, so Univer would sit beside a file reader, not replace it.

### Cited Findings

- A search of all method names on the API, workbook, sheet and range objects for import/export/xlsx/xls/csv/save/print found only `workbook.save()`, which returns Univer's own JSON — run 01
- The docs' import/export page uses `@univerjs-pro/exchange-client`, `@univerjs-pro/sheets-exchange-client` and `@univerjs/preset-sheets-advanced`, and says the calls need a conversion backend — [Univer docs](https://docs.univer.ai/guides/sheets/features/import-export)
- `@univerjs/preset-sheets-advanced` 1.7.0 is outside the pro name scope but depends on 26 `@univerjs-pro/*` packages, including `@univerjs-pro/license`. `@univerjs-pro/exchange-client` lists its licence as "Univer Office SDK Licensing" — `npm view`, [npm](https://www.npmjs.com/package/@univerjs/preset-sheets-advanced)
- Converter results — [run 11](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/11-xlsx.mjs):

| File                   | Convert | To first canvas | Result                                                                    |
| ---------------------- | ------- | --------------- | ------------------------------------------------------------------------- |
| small.xlsx (20 rows)   | 7 ms    | 601 ms          | values, number formats, dates, formula `=D2*1.2`, 2 sheets, merge `A1:C1` |
| small.xls              | 3 ms    | 444 ms          | same, but no formulas (my SheetJS-written sample may not have held them)  |
| small.csv              | 1 ms    | 441 ms          | loaded; date became `45658.229…` and showed `1/1/25`                      |
| big.xlsx (10,000 rows) | 115 ms  | 562 ms          | sort 163 ms, filter 40 ms                                                 |

- After a sort, the formula was rewritten for its new row and the amounts still matched — run 11
- Export: `getDataRange().getValues()` → `XLSX.utils.aoa_to_sheet` → `XLSX.write` gave a file that read back correctly with an edited cell. Values only, no styles or formulas — run 11
- `npm audit` on `xlsx` 0.18.5: 1 high-severity entry (prototype pollution GHSA-4r6h-8v6p-xvw6, ReDoS GHSA-5pgg-2g8v-p4x9), "No fix available" on npm — local `npm audit`

```ts
import * as XLSX from 'xlsx';
import {
  BooleanNumber,
  CellValueType,
  LocaleType,
  type ICellData,
  type IStyleData,
  type IWorkbookData,
} from '@univerjs/presets';

export function xlsxToUniver(bytes: ArrayBuffer, id: string): Partial<IWorkbookData> {
  const wb = XLSX.read(bytes, { cellNF: true, cellStyles: true, cellFormula: true });
  const styles: Record<string, IStyleData> = {};
  const styleId = (fmt?: string) => {
    if (!fmt || fmt === 'General') return undefined;
    const k = `n:${fmt}`;
    styles[k] ??= { n: { pattern: fmt } };
    return k;
  };
  const sheets: NonNullable<IWorkbookData['sheets']> = {};
  const sheetOrder: string[] = [];
  wb.SheetNames.forEach((name, n) => {
    const ws = wb.Sheets[name];
    const ref = XLSX.utils.decode_range(ws['!ref'] ?? 'A1');
    const cellData: Record<number, Record<number, ICellData>> = {};
    for (let r = ref.s.r; r <= ref.e.r; r++)
      for (let c = ref.s.c; c <= ref.e.c; c++) {
        const x = ws[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined;
        if (!x || x.t === 'z') continue;
        const cell: ICellData =
          x.t === 'n'
            ? { v: x.v as number, t: CellValueType.NUMBER }
            : x.t === 'b'
              ? { v: x.v ? 1 : 0, t: CellValueType.BOOLEAN }
              : { v: String(x.w ?? x.v ?? ''), t: CellValueType.STRING };
        if (x.f) cell.f = `=${x.f}`;
        const s = styleId(x.z as string | undefined);
        if (s) cell.s = s;
        (cellData[r] ??= {})[c] = cell;
      }
    const sid = `sheet-${n + 1}`;
    sheetOrder.push(sid);
    sheets[sid] = {
      id: sid,
      name,
      cellData,
      rowCount: ref.e.r + 1,
      columnCount: ref.e.c + 1,
      mergeData: (ws['!merges'] ?? []).map((m) => ({
        startRow: m.s.r,
        endRow: m.e.r,
        startColumn: m.s.c,
        endColumn: m.e.c,
      })),
      columnData: Object.fromEntries(
        (ws['!cols'] ?? []).flatMap((c, i) =>
          c ? [[i, { ...(c.wpx ? { w: c.wpx } : {}), ...(c.hidden ? { hd: BooleanNumber.TRUE } : {}) }]] : [],
        ),
      ),
      rowData: Object.fromEntries(
        (ws['!rows'] ?? []).flatMap((r, i) => (r?.hidden ? [[i, { hd: BooleanNumber.TRUE }]] : [])),
      ),
    };
  });
  return { id, name: id, locale: LocaleType.EN_US, sheetOrder, styles, sheets };
}
```

### Inferences

- The `.229` in the CSV date looks like a time-zone offset (5.5 h / 24 h = 0.229), so CSV dates need separate handling.

### Gaps

- Only files I generated were tried, not real Excel exports. The converter does not carry fonts, colours, borders, images or charts.

## 8. Production build size

### Takeaway

Large. Core alone is 7.1 MB minified (1.77 MB gzip) of JavaScript. Sort and filter add only about 56 kB gzip. It should be loaded on demand.

### Cited Findings

`vite build`, English locale only, React 18.3.1 included in each Univer build. kB = 1,000 bytes, gzip level 9. Source: `tests/size.mjs` over the build output.

| Build                                                                | JS minified | JS gzip    | CSS minified | CSS gzip |
| -------------------------------------------------------------------- | ----------- | ---------- | ------------ | -------- |
| React only (for reference)                                           | 139 kB      | 44.5 kB    | none         | none     |
| Core                                                                 | 7,115.5 kB  | 1,767.5 kB | 137.6 kB     | 19.8 kB  |
| Core + sort + filter                                                 | 7,331.4 kB  | 1,823.2 kB | 138.9 kB     | 20.2 kB  |
| Core + sort + filter + data validation                               | 7,518.5 kB  | 1,867.5 kB | 139.8 kB     | 20.3 kB  |
| Separate plugins, no number-format or formula UI, with sort + filter | 6,645.2 kB  | 1,679.0 kB | 136.0 kB     | 19.9 kB  |
| SheetJS `xlsx` 0.18.5 only (for reference)                           | 325 kB      | 109.4 kB   | none         | none     |

- Each Univer build also emits 77 small on-demand files (4.6 MB, mostly named by language code). None loaded when the built page opened — run "prod"
- Vite printed "use client" directive warnings and a chunk-size warning; the build succeeded and ran with an empty console — `size/core.log`, run "prod"
- The separate-plugin build rendered, and its sort and filter calls ran — `tests/prod2.mjs`

### Inferences

- Skipping presets saves only about 8% gzip, so it is not a fix for size.

### Gaps

- Running formulas in a web worker was not tried.

## 9. Two instances, StrictMode, mount and unmount

### Takeaway

Both work. The one error was a React 18 development warning on unmount, which went away when `dispose()` was deferred with `setTimeout(…, 0)`.

### Cited Findings

From [run 10](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/10-mount.mjs) and [run 10b](/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/tests/10b.mjs):

- **Two instances** (different workbook ids): sorting A left B unchanged, filtering B left A without a filter, only A's sort event fired, each kept its own selection, typing went to the one last clicked. Console: `[]` — `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/10-two.png`
- **StrictMode:** created twice, one canvas left, data shown. Error text: `Warning: Attempted to synchronously unmount a root while React was already rendering. React cannot finish unmounting the root until the current render has completed, which may lead to a race condition.`
- The same warning appeared on unmounting when `key` changed without StrictMode (run 11)
- **20 toggles**, some 50 ms apart: one canvas left, heap 123 MB before and after garbage collection, same warning only
- With deferred `dispose()`: StrictMode and the 20 toggles both gave an empty console

### Gaps

- Two instances with the **same** workbook id were not tried.

## 10. Compact view, about 720 x 360 px

### Takeaway

Works. All bars and the context menu can be turned off, and sort and filter stay reachable from the header icons.

### Cited Findings

```ts
UniverSheetsCorePreset({
  container: el,
  header: false,
  toolbar: false,
  formulaBar: false,
  footer: false,
  contextMenu: false,
  sheets: { protectedRangeShadow: 'none' },
});
```

- 720 x 360 box: about 13 data rows visible, frozen header, right-click opened no menu, filter panel opened — run 10, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/10-compact.png`
- The filter panel measured 384 x 328 px and floats over the page, going past the edge of the 720 px box — run 10, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/10-compact-panel.png`
- Everything together (compact, lock A, drop-down sort, rows 2, 3 and 7 picked) returned INV-1014, INV-1002 and INV-1004 with an empty console — run 13, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/13-recommended.png`
- Compact with tick boxes and lock B — run 12, `/private/tmp/claude-501/s/335195783692/scratchpad/univer-poc/shots/12-locked-compact.png`
- The grid is drawn on a canvas: the page's `innerText` was empty in this view — run 10

### Inferences

- Screen readers, browser find and DOM-based tests will not see cell text. In my tests, cells had to be clicked by pixel position. `getCellRect()` is measured from the canvas, not the page, so add the canvas offset.

### Gaps

- Panel position when the card is near the bottom of the window, phone widths, dark mode and accessibility were not tested.
