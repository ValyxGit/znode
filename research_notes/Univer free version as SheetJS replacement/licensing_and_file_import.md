# Univer Sheets: free vs Pro, and whether the free version can replace SheetJS for file import/export

Checked 23 December 2026. Current release: Univer 1.7.0 (published the same day). The docs site still labels itself 1.6.3. "Source-read" means the finding comes from reading the published npm package, not from running it. Nothing here was run end to end (see the Gaps under the workarounds question).

## 1. Can free Univer replace SheetJS for reading and writing Excel/CSV files?

### Takeaway

**No.** Free Univer has no code that reads or writes .xlsx, .xls or .csv files. That feature is commercial and also needs a server. Free Univer is a grid/editor that takes JSON (`IWorkbookData`), so a separate parser such as SheetJS is still needed. What Univer could replace is the custom React grid, not SheetJS.

### Cited Findings

- Vendor FAQ: Office file conversion (import and export of XLSX, DOCX, PPTX) "is part of the commercial Server SDK, not the open-source edition." — [Univer pricing](https://univer.ai/pricing)
- Edition table, "Office file conversion" row: open source = "Pro file conversion services are not included". — [Univer pricing](https://univer.ai/pricing)
- "The editor cannot open an Excel file directly. The server first converts the file into Univer document data, and on export it converts the edited data back into an Excel file." Both directions use the server-side `@univerjs-pro/exchange-node` module. — [Import/export overview](https://docs.univer.ai/server/import-export)
- The Sheets import/export docs page is flagged `"license": true`, `"server": true`. Packages: `@univerjs-pro/exchange-client`, `@univerjs-pro/sheets-exchange-client`, or `@univerjs/preset-sheets-advanced`. — [Sheets import/export](https://docs.univer.ai/guides/sheets/features/import-export.md)
- The "snapshot" APIs (`importSheetToSnapshotAsync`, `exportSheetBySnapshotAsync`) do not need collaboration, but "require the same backend". They are not client-side. — [Sheets import/export](https://docs.univer.ai/guides/sheets/features/import-export.md)
- Pro formats: import .xls, .xlsx, .csv, .tsv; export .xlsx, .csv, .tsv (one sheet at a time for CSV/TSV). No .xls export. — [Sheets import/export](https://docs.univer.ai/guides/sheets/features/import-export.md)
- `@univerjs-pro/exchange-node` is a Node.js SDK using native binaries for macOS, Linux and Windows; no WASM/browser target is listed. — [exchange-node on npm](https://www.npmjs.com/package/@univerjs-pro/exchange-node), [binding package metadata](https://registry.npmjs.org/@univerjs-pro/exchange-node-binding/latest)
- The open-source README says the same: snapshot saving "is separate from XLSX import and export, which uses the separately distributed file-conversion capabilities." — [Univer README](https://github.com/dream-num/univer/blob/dev/README.md)
- Univer 1.2.0 removed the built-in import/export menus even for Pro; only services and APIs remain. — [Sheets import/export](https://docs.univer.ai/guides/sheets/features/import-export.md)
- CSV: Univer's blog has a tutorial for writing your own CSV-import plugin on the open-source packages. It is example code, not a shipped feature. — [CSV import plugin tutorial](https://docs.univer.ai/blog/csv-import-plugin)

### Inferences

- With no server available, even the paid product would not work as the app stands today. Paying would not remove the need for a backend.

### Gaps

- No official statement found on a planned free, client-side or WASM converter.

## 2. Licences, Freemium limits and pricing

### Takeaway

The open-source core is Apache-2.0 and free for commercial use. `@univerjs-pro/*` packages are proprietary. Without a key they still run, with watermarks and limits, but the vendor says commercial production use needs a paid licence (from $99/month). For a "free only" product, treat every Pro package as off limits.

### Cited Findings

**Open source**

- Repository licence is Apache-2.0. — [LICENSE](https://github.com/dream-num/univer/blob/dev/LICENSE)
- "Can I use Univer in a commercial product for free? Yes, with the open-source core under Apache-2.0." — [Univer pricing](https://univer.ai/pricing)
- The free packages checked on npm (`@univerjs/core`, `presets`, `preset-sheets-core`, `preset-sheets-sort`, `preset-sheets-filter`, `sheets-table`, `sheets-note`, `sheets-drawing`) are all 1.7.0 and Apache-2.0. — [example: preset-sheets-sort](https://registry.npmjs.org/@univerjs/preset-sheets-sort/latest)

**Pro packages**

- `@univerjs-pro/*` packages declare the licence "Univer Office SDK Licensing". — [exchange-client metadata](https://registry.npmjs.org/@univerjs-pro/exchange-client/latest)
- **Trap:** `@univerjs/preset-sheets-advanced` has the free-looking `@univerjs/` prefix, but it depends on `@univerjs-pro/*` packages, points at the `univer-pro` repository and declares no licence. — [preset-sheets-advanced metadata](https://registry.npmjs.org/@univerjs/preset-sheets-advanced/latest)

**Running Pro without a key** — [Licence configuration](https://docs.univer.ai/server/license)

| Part                                        | Behaviour without a licence                                              |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| Web SDK (charts, pivots, sparklines, print) | Works, "with watermarks on affected output"                              |
| Collaboration                               | 1 node, 3 editing connections                                            |
| Exchange (file conversion server)           | Unlimited imports; 10 watermark-free exports per month, then watermarked |

- It is not a hard block and not time-limited in the text found. An _invalid_ key does cause errors on export. — [Export licensing](https://docs.univer.ai/server/import-export/license)
- No licence limit on file size or cell count, for Free or commercial. — [Export licensing](https://docs.univer.ai/server/import-export/license)
- "Commercial production use requires Business or Enterprise." Freemium is described as the "Free Trial evaluation mode" for development and testing. — [Univer pricing](https://univer.ai/pricing)
- "Personal or non-commercial use does not automatically remove watermarks or usage limits." — [Univer pricing](https://univer.ai/pricing)
- A separate localhost-only free licence allows local use but not commercial use. — [Univer pricing](https://univer.ai/pricing)

**Price** — [Univer pricing](https://univer.ai/pricing)

| Plan       | Price                         | Limits                                                                               |
| ---------- | ----------------------------- | ------------------------------------------------------------------------------------ |
| Freemium   | $0                            | Development and testing only; limits above                                           |
| Business   | From $99/month or $1,000/year | From 25 editing connections and 5,000 exports/month; one main domain plus subdomains |
| Enterprise | Custom                        | No licence limit on connections or exports                                           |

### Inferences

- Using Freemium in a live commercial product appears to breach the stated terms, even though the software keeps running.

### Gaps

- The Pro tarballs inspected contain no LICENSE file, so the full legal text was not read. Terms above come from the pricing and docs pages.
- **Conflict:** a search result for an older "Upgrade to Pro" docs page mentioned unlicensed limits of 1 MB import and 10,000 cells export. That URL now redirects to the current licence page, which has no such limits. Treat the old numbers as superseded.

## 3. Feature matrix: free vs Pro (Sheets)

### Takeaway

Sort, filter, hyperlinks, formulas, tables, validation, conditional formatting, find and replace, images, comments, notes and range protection are free. File import/export, printing, charts, pivots, sparklines, shapes, grouping, collaboration and history are Pro.

### Cited Findings

Sources: the vendor's [feature comparison](https://univer.ai/compare/) (Sheets, updated 8 December 2026; it tags features "Open source"), the edition table on [pricing](https://univer.ai/pricing), and the package list on each feature's docs page.

| Feature                                      | Free?                  | Package / note                                                                                                                    |
| -------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Sort, single and multi-column                | **Free**               | `preset-sheets-sort`; docs flag `license: false` ([sort](https://docs.univer.ai/guides/sheets/features/sort.md))                  |
| Sort by font/fill colour                     | Not available          | Not in Pro either ([compare](https://univer.ai/compare/))                                                                         |
| Filter by values, conditions, colours        | **Free**               | `preset-sheets-filter`; docs flag `license: false` ([filter](https://docs.univer.ai/guides/sheets/features/filter.md))            |
| Independent (per-user) filter views          | Not tagged open source | Partial, preview ([compare](https://univer.ai/compare/))                                                                          |
| Data validation, checkboxes                  | **Free**               | `preset-sheets-data-validation` ([docs](https://docs.univer.ai/guides/sheets/features/data-validation.md))                        |
| Conditional formatting                       | **Free**               | `preset-sheets-conditional-formatting`; "Stop If True" priority is not tagged open source ([compare](https://univer.ai/compare/)) |
| Find and replace                             | **Free**               | `preset-sheets-find-replace` ([docs](https://docs.univer.ai/guides/sheets/features/find-replace.md))                              |
| Hyperlinks                                   | **Free**               | `preset-sheets-hyper-link` ([docs](https://docs.univer.ai/guides/sheets/features/hyper-link.md))                                  |
| Images (floating and in-cell)                | **Free**               | `preset-sheets-drawing` ([docs](https://docs.univer.ai/guides/sheets/features/images.md))                                         |
| Comments (threaded)                          | **Free**               | `preset-sheets-thread-comment`; server optional ([docs](https://docs.univer.ai/guides/sheets/features/comments.md))               |
| Notes                                        | **Free**               | `preset-sheets-note` ([docs](https://docs.univer.ai/guides/sheets/features/notes.md))                                             |
| Tables, structured references                | **Free**               | `preset-sheets-table` ([docs](https://docs.univer.ai/guides/sheets/features/table.md))                                            |
| Formulas, incl. XLOOKUP, FILTER, LET, LAMBDA | **Free**               | In `preset-sheets-core` ([compare](https://univer.ai/compare/))                                                                   |
| Advanced formula engine                      | **Pro**                | `@univerjs-pro/engine-formula` ([docs](https://docs.univer.ai/guides/sheets/features/advanced-formula.md))                        |
| Number formats                               | **Free**               | In `preset-sheets-core` ([compare](https://univer.ai/compare/))                                                                   |
| Sheet and range protection                   | **Free**               | Workbook-structure protection is not tagged open source ([compare](https://univer.ai/compare/))                                   |
| Freeze, merge, copy/paste, autofill          | **Free**               | Core ([compare](https://univer.ai/compare/))                                                                                      |
| Row/column grouping (outline)                | **Pro**                | `@univerjs-pro/sheets-outline` ([docs](https://docs.univer.ai/guides/sheets/features/outline.md))                                 |
| Print / PDF output                           | **Pro**                | `@univerjs-pro/sheets-print` ([docs](https://docs.univer.ai/guides/sheets/features/print.md))                                     |
| Charts                                       | **Pro**                | `@univerjs-pro/sheets-chart` ([docs](https://docs.univer.ai/guides/sheets/features/charts.md))                                    |
| Pivot tables, pivot charts, slicers          | **Pro**                | `@univerjs-pro/sheets-pivot`, `sheets-slicer` ([docs](https://docs.univer.ai/guides/sheets/features/pivot-table.md))              |
| Sparklines                                   | **Pro**                | `@univerjs-pro/sheets-sparkline` ([docs](https://docs.univer.ai/guides/sheets/features/sparkline.md))                             |
| Shapes                                       | **Pro**                | `@univerjs-pro/sheets-shape` ([docs](https://docs.univer.ai/guides/sheets/features/shapes.md))                                    |
| Import/export XLSX, XLS, CSV                 | **Pro + server**       | `@univerjs-pro/exchange-*` ([docs](https://docs.univer.ai/guides/sheets/features/import-export.md))                               |
| Real-time collaboration, shared cursors      | **Pro + server**       | Docs flag licence and server ([docs](https://docs.univer.ai/guides/sheets/features/collaboration.md))                             |
| Edit/version history                         | **Pro + server**       | ([docs](https://docs.univer.ai/guides/sheets/features/edit-history.md))                                                           |

### Inferences

- Features marked "not tagged open source" may still partly work in the free packages. The comparison page only confirms the ones it tags.

### Gaps

- **Conflict:** defined names are listed as open source in the [README](https://github.com/dream-num/univer/blob/dev/README.md), but the comparison row "Defined names and cross-sheet references" has no open-source tag.
- The docs flag charts, pivots, print and sparklines without `license: true`, because they run without a key. The packages are still `@univerjs-pro/*`, and pricing lists them as commercial.
- "Live share" was not found as a separately named current feature; cursor and selection sync sits under collaboration.

## 4. Free ways to get .xlsx, .xls and .csv into Univer

### Takeaway

The safest free route is to keep SheetJS as the parser and write a small converter from its cells to Univer's `IWorkbookData`. It is the only free client-side option found that covers all three input formats without a young community package. The community converters exist but are immature, and hyperlinks look like a weak spot in them.

### Cited Findings

| Route                                      | .xls in                          | .xlsx in                  | .csv in | .xlsx out | Licence    | Maturity                              |
| ------------------------------------------ | -------------------------------- | ------------------------- | ------- | --------- | ---------- | ------------------------------------- |
| **SheetJS CE + own converter**             | Yes                              | Yes                       | Yes     | Yes       | Apache-2.0 | Mature parser; converter is your code |
| ExcelJS + own converter                    | No                               | Yes                       | Yes     | Yes       | MIT        | Popular, stalled                      |
| `@mertdeveci55/univer-import-export` 0.2.1 | Yes, using SheetJS               | Yes                       | Yes     | Yes       | MIT        | 5 Jan 2026; ~7,700 downloads/week     |
| `@zwight/luckyexcel` 1.1.6                 | No                               | Yes                       | Yes     | Yes       | MIT        | 11 Jun 2025; ~7,100/week              |
| `@inno76/univer-import-export` 0.2.3       | Same code family as mertdeveci55 | Yes                       | Yes     | Yes       | MIT        | 9 Jul 2026; ~800/week                 |
| `@rai-rmg/ixora-sheets-exchange` 0.1.0     | No                               | Yes                       | No      | Yes       | Apache-2.0 | One release, 3 Sep 2026; ~35/week     |
| `luckyexcel` 1.0.1 (original)              | No                               | Yes, to Luckysheet format | No      | No        | MIT        | Repo archived; last release 2021      |

Sources: [SheetJS formats](https://docs.sheetjs.com/docs/miscellany/formats/), [ExcelJS README](https://github.com/exceljs/exceljs), [mertdeveci55](https://www.npmjs.com/package/@mertdeveci55/univer-import-export), [zwight](https://github.com/zwight/Luckyexcel), [inno76](https://www.npmjs.com/package/@inno76/univer-import-export), [ixora](https://www.npmjs.com/package/@rai-rmg/ixora-sheets-exchange), [Luckyexcel](https://github.com/dream-num/Luckyexcel).

**`@mertdeveci55/univer-import-export`**

- Claims "full format preservation", including charts, hyperlinks and conditional formatting. — [README](https://unpkg.com/@mertdeveci55/univer-import-export@0.2.1/README.md)
- **It uses SheetJS for .xls.** The code calls SheetJS to rewrite .xls as .xlsx, and its ES module build imports `xlsx`, which is listed only as a dev dependency (^0.18.5). The app would have to install `xlsx` itself. (Source-read) — [bundle](https://unpkg.com/@mertdeveci55/univer-import-export@0.2.1/dist/luckyexcel.esm.js), [package.json](https://unpkg.com/@mertdeveci55/univer-import-export@0.2.1/package.json)
- The GitHub repository named in its metadata returned 404 on 23 December 2026. — [metadata](https://registry.npmjs.org/@mertdeveci55/univer-import-export/latest)

**`@zwight/luckyexcel`**

- Its README says it is a fork of Luckyexcel's June 2022 code. It pins `@univerjs/core` ^0.6.0, far behind 1.7.0. — [metadata](https://registry.npmjs.org/@zwight/luckyexcel/latest)

**`@rai-rmg/ixora-sheets-exchange`**

- Says it converts snapshots to and from .xlsx "entirely in JavaScript/TypeScript, no backend server required". — [README](https://unpkg.com/@rai-rmg/ixora-sheets-exchange@0.1.0/README.md)
- Its listed GitHub repository also returned 404. — [metadata](https://registry.npmjs.org/@rai-rmg/ixora-sheets-exchange/latest)

**Hyperlinks (source-read, important for this app)**

- In Univer 1.7.0, `getHyperLinks()` reads links from a cell's rich text: `cell.p.body.customRanges` entries whose `rangeType` is `HYPERLINK` (0), with the URL in `properties.url`. — [facade source](https://unpkg.com/@univerjs/sheets-hyper-link@1.7.0/lib/es/facade.js)
- `@mertdeveci55` writes imported links with `rangeType: 2`, which in Univer 1.7.0 means a different type (`SDT`). — [bundle](https://unpkg.com/@mertdeveci55/univer-import-export@0.2.1/dist/luckyexcel.esm.js)
- `ixora` reads and writes links only in a separate `SHEET_HYPER_LINK_PLUGIN` resource, not in the cell's rich text. — [source](https://unpkg.com/@rai-rmg/ixora-sheets-exchange@0.1.0/lib/es/index.js)
- SheetJS exposes a link as `cell.l.Target` for .xlsx and .xls, so an own converter can write the shape Univer expects. — [SheetJS hyperlinks](https://docs.sheetjs.com/docs/csf/features/hyperlinks)

**Server-side conversion**

- Univer's own converter is Pro (section 1). A free server route would be the same open-source parsers in Node; `@ims-view/server` 1.2.5 (MIT, ExcelJS-based) is one published example. — [metadata](https://registry.npmjs.org/@ims-view/server/latest)

### Inferences

- Hyperlinks imported by the two community packages above probably will not be recognised as links by Univer 1.7.0. This follows from the source and was not run.
- SheetJS CE does not carry cell styling (it is a [SheetJS Pro](https://sheetjs.com/pro/) feature), so imported files would show values, number formats, merges and links but not fonts or colours. That matches what the app extracts today (text and links).
- For export: `workbook.save()` → own converter → SheetJS `write`. If hidden/filtered rows should be left out, the app must do that itself.

### Gaps

- **No conversion was run.** A planned sandboxed test (SheetJS → Univer → sort/filter → save → .xlsx, plus two community converters) was blocked by the coding tool's permission check. Fidelity statements rest on source and READMEs only.
- Performance with 15 MB files was not measured for any route.
- No official Univer guide for a SheetJS or ExcelJS converter was found. An older Chinese docs text suggesting an open-source parser appeared only in a search snippet; the current page does not contain it.

## 5. Does the free version have a JSON format and a save method?

### Takeaway

Yes. `IWorkbookData` is the workbook JSON, and `fWorkbook.save()` returns it. Both are free.

### Cited Findings

- `IWorkbookData` "is the snapshot of a workbook": `id`, `name`, `styles`, `sheetOrder`, `sheets`, and `resources` for plugin data. — [Workbook data](https://docs.univer.ai/guides/sheets/model/workbook-data)
- Load with `univerAPI.createWorkbook(data)`; save with `univerAPI.getActiveWorkbook().save()`. — [Sheets API](https://docs.univer.ai/guides/sheets/features/core/sheets-api)
- A single sheet: `fWorksheet.getSheet().getSnapshot()`. — [Sheets API](https://docs.univer.ai/guides/sheets/features/core/sheets-api)
- A cell being edited is not in the snapshot until editing ends; call `await fWorkbook.endEditingAsync(true)` before `save()`. — [Univer docs bundle](https://docs.univer.ai/llms-full.txt)
- The open-source packages also run without a UI in Node.js. — [Headless Univer](https://docs.univer.ai/guides/sheets/getting-started/node)

### Inferences

- The snapshot is JSON, not an Excel file. Users cannot open it in Excel without a converter.

### Gaps

- None significant.

## 6. SheetJS side: security, licence, scope, and ExcelJS as an alternative

### Takeaway

Keep SheetJS but upgrade it. `xlsx@0.18.5` has two high-severity advisories that apply to parsing user files, and the fix (0.20.3) is not on the npm registry under `xlsx`. SheetJS has no grid, sort or filter interface, so it and Univer do different jobs. ExcelJS is not a good replacement: no .xls, and upstream has stalled.

### Cited Findings

**Advisories affecting 0.18.5**

| CVE                                                                 | Severity   | Problem                                        | Fixed in |
| ------------------------------------------------------------------- | ---------- | ---------------------------------------------- | -------- |
| [CVE-2023-30533](https://github.com/advisories/GHSA-4r6h-8v6p-xvw6) | High (7.8) | Prototype pollution when reading crafted files | 0.19.3   |
| [CVE-2024-22363](https://github.com/advisories/GHSA-5pgg-2g8v-p4x9) | High (7.5) | Regular-expression denial of service           | 0.20.2   |

- The first advisory says workflows that never read arbitrary files are unaffected. This app reads uploaded files, so it is in scope. — [GHSA-4r6h-8v6p-xvw6](https://github.com/advisories/GHSA-4r6h-8v6p-xvw6)
- npm's latest `xlsx` is still 0.18.5 (24 March 2022). The CDN's latest is 0.20.3. — [npm metadata](https://registry.npmjs.org/xlsx), [CDN package.json](https://cdn.sheetjs.com/xlsx-latest/package/package.json)
- Official fix: `npm rm --save xlsx`, then `npm i --save https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`. SheetJS "strongly" recommends keeping a local copy of the tarball ("vendoring"). — [SheetJS install docs](https://docs.sheetjs.com/docs/getting-started/installation/frameworks)
- **npm 12 blocks that command by default.** `allow-remote` now defaults to `none`; opt in per project in `.npmrc` or per command. Seen first-hand: npm 12.2.2 refused the SheetJS URL with `EALLOWREMOTE`. — [npm 12 config](https://docs.npmjs.com/cli/v12/using-npm/config)
- `@e965/xlsx` 0.20.3 is a third-party republish on the npm registry (~2.3 million downloads/week). It is not published by SheetJS. — [npm metadata](https://registry.npmjs.org/@e965/xlsx/latest)

**Licence and scope**

- SheetJS Community Edition is Apache-2.0; commercial use is allowed with attribution. — [SheetJS licence](https://docs.sheetjs.com/docs/miscellany/license)
- It describes itself as a "Spreadsheet data parser and writer". — [CDN package.json](https://cdn.sheetjs.com/xlsx-latest/package/package.json)
- For display, its docs point to separate third-party data grids. — [SheetJS data grids](https://docs.sheetjs.com/docs/demos/grid/)
- Its only filter-related item found is `!autofilter`, a range written into the file. — [SheetJS sheet objects](https://docs.sheetjs.com/docs/csf/sheet)
- It reads and writes .xlsx, .xls and CSV. — [SheetJS formats](https://docs.sheetjs.com/docs/miscellany/formats/)

**ExcelJS**

- Latest stable release 4.4.0, 19 October 2023; last commit on the default branch 12 January 2024; about 840 open issues and PRs; MIT; not archived. — [npm metadata](https://registry.npmjs.org/exceljs), [repository](https://github.com/exceljs/exceljs)
- An "Intent to fork - maintainers attention required" issue from a MUI developer has been open since May 2024. — [Issue 2764](https://github.com/exceljs/exceljs/issues/2764)
- The README describes XLSX and JSON, with no .xls support. — [ExcelJS README](https://github.com/exceljs/exceljs)
- Forks: `@protobi/exceljs` 4.4.0-protobi.10 (7 May 2026, self-described "temporary fork"), and `exceljs-next` 4.5.1 (first published 12 November 2026, ~360 downloads/week). — [protobi](https://registry.npmjs.org/@protobi/exceljs/latest), [exceljs-next](https://registry.npmjs.org/exceljs-next/latest)

### Inferences

- The SheetJS upgrade is worth doing whatever is decided about Univer.

### Gaps

- Whether the app's own npm or pnpm version applies the new `allow-remote` default was not checked.
- Compatibility of the app's current code with 0.20.3 was not tested.
