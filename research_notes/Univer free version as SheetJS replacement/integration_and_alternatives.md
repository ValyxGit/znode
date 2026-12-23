# Free Univer Sheets: integration cost, risk, maturity, and free alternatives (checked 23 December 2026)

Conventions used below:

- **[Own test]** = measured by the researcher on 23 Dec 2026 in a throwaway folder outside the repository, with `@univerjs/*` 1.7.0, React 18.3.1 and rxjs 7. It is first-hand but a small test, not a published benchmark. The link next to it is the package or issue it relates to.
- Sizes: "min" = minified, "gz" = gzip level 9, 1 KiB = 1024 bytes. Method: esbuild, ESM, code splitting on, target `chrome89`, `react`/`react-dom` external (as with a shared Module Federation singleton), English locale only.
- "PAID" marks anything that needs a commercial licence.

## Univer: version, release cadence, stability, maintainers

### Takeaway

Free Univer is past 1.0 (1.0.0 on 23-24 Sep 2026, 1.7.0 on 23 Dec 2026), popular and very actively developed. But it ships a minor version about every two weeks, and almost every one of them has a "Breaking changes" section, so an exact version pin and planned upgrades are needed.

### Cited Findings

- Latest stable `@univerjs/core` is **1.7.0, published 2026-12-23**, licence Apache-2.0 — [npm registry](https://registry.npmjs.org/@univerjs%2fcore)
- **1.0.0 was published on 2026-09-23** (GitHub release dated 2026-09-24). Since then: 1.1.0 (17 Oct), 1.2.0 (22 Oct), 1.3.0 (29 Oct), 1.4.0 (7 Nov), 1.5.0 (14 Nov), 1.6.0 (21 Nov), 1.6.3 (5 Dec), 1.7.0 (23 Dec). That is 7 minor versions in 3 months — [npm registry](https://registry.npmjs.org/@univerjs%2fcore)
- Before 1.0 it went from 0.10.x to 0.25.x between Aug 2025 and Sep 2026 — [npm registry](https://registry.npmjs.org/@univerjs%2fcore)
- 1.0.0 breaking changes that touch free Sheets: browser target moved from Chrome 70 to **Chrome 88** (Firefox 90, Safari 14.1); presets no longer ship UMD builds; `createUniverSheet()` → `createWorkbook()`, `getActiveUniverSheet()` → `getActiveWorkbook()`; legacy event hooks → `addEvent()` — [v1.0.0 release notes](https://github.com/dream-num/univer/releases/tag/v1.0.0)
- "Breaking changes" sections also appear in minor releases 1.1.0, 1.2.0, 1.3.0, 1.4.0, 1.5.0 and 1.7.0. Many items are PAID-package or server only, but some hit free Sheets:
  - 1.7.0: a compact locale such as `'enUS'` now throws `RangeError`; use `LocaleType.EN_US` / `'en-US'` — [v1.7.0](https://github.com/dream-num/univer/releases/tag/v1.7.0)
  - 1.5.0: Worker exports removed from package roots; custom Worker scripts must use the new `/worker` entries — [v1.5.0](https://github.com/dream-num/univer/releases/tag/v1.5.0)
  - 1.3.0: font categories became an enum — [v1.3.0](https://github.com/dream-num/univer/releases/tag/v1.3.0)
  - 1.1.0: iterative-calculation API replaced; the Node preset for Sheets dropped — [v1.1.0](https://github.com/dream-num/univer/releases/tag/v1.1.0)
- The 0.25 series gets **security updates only, for one year** from the 1.0 release — [v1.0.0 release notes](https://github.com/dream-num/univer/releases/tag/v1.0.0)
- All `@univerjs/*` packages must be kept on the same version — [v1.3.0 release notes](https://github.com/dream-num/univer/releases/tag/v1.3.0), [framework overview](https://docs.univer.ai/guides/sheets/getting-started/integrations.md)
- GitHub on 23 Dec 2026: **32,746 stars, 2,833 forks, 95 open issues, 108 open PRs, 2,148 closed issues**, last push the same day — [GitHub API](https://api.github.com/repos/dream-num/univer)
- npm downloads 16-22 Dec 2026: 962,010 for `@univerjs/core`, 666,175 for `@univerjs/preset-sheets-core` — [npm downloads API](https://api.npmjs.org/downloads/point/last-week/@univerjs/core)
- Maintained by the `dream-num` organisation (also behind the predecessor Luckysheet). It is open-core: this repository is Apache-2.0 and may be used in commercial applications; "commercial extensions" are licensed separately, and Freemium evaluation of them "includes watermarks and feature limits" — [README](https://github.com/dream-num/univer#scope-and-licensing)
- A maintainer said on 12 Nov 2026 that they plan to open-source more Pro packages in stages; "Import and export" is on the list being voted on. No date and no commitment for that item — [issue #8180](https://github.com/dream-num/univer/issues/8180)
- Free vs PAID per Univer's own comparison: sorting, AutoFilter, conditional formatting, tables and find/replace are open source; **XLSX import/export and XLS import are PAID and run through the Server SDK**; charts and pivots are PAID — [univer.ai/compare](https://univer.ai/compare/)
- The import/export docs list `license: true` and `server: true` and require a conversion backend — [Import and export](https://docs.univer.ai/guides/sheets/features/import-export.md)

### Inferences

- Free Univer does not replace SheetJS: the file still has to be parsed by SheetJS (or another parser) and mapped to Univer's `IWorkbookData`. It would replace the hand-made grid, not the parser.
- Do not adopt 1.7.0 on its release day for production; 1.6.3 (5 Dec) or a later 1.7.x patch is the safer pin. (Judgement, not a sourced claim.)
- Budget a recurring upgrade cost: minors are not semver-safe.

### Gaps

- No published long-term-support policy for 1.x was found.
- The legal company name behind `dream-num` was not confirmed from the README.

## React support: versions, peers, StrictMode, multiple instances, dispose

### Takeaway

React 18.3 and 19 are supported, and the documented mount pattern worked in StrictMode with two instances. Univer runs its own React root inside your container, so it is a mounted widget, not a real React child.

### Cited Findings

- Peer dependencies of `@univerjs/preset-sheets-core` (and the sort and filter presets) 1.7.0: `react` and `react-dom` `^16.9.0 || ^17 || ^18 || ^19`, and `rxjs >=7.0.0` — [npm registry](https://registry.npmjs.org/@univerjs%2fpreset-sheets-core/latest)
- "Univer's view layer is built against React 18.3.1" — [Integrate in React](https://docs.univer.ai/guides/sheets/getting-started/integrations/react.md)
- StrictMode: the current docs give a supported pattern. Create a fresh child `div` inside `useEffect`, and in cleanup call `univer.dispose()` and remove the div inside `queueMicrotask`. Reasons given: isolates the double mount, and avoids React's nested-root unmount warning — [Integrate in React](https://docs.univer.ai/guides/sheets/getting-started/integrations/react.md)
- An older Univer page still in the search index says StrictMode is not supported because of the DI mechanism. It conflicts with the current docs, and its Markdown version now returns "Not Found" — [old troubleshooting page](https://docs.univer.ai/guides/sheets/troubleshooting); superseded by [Integrate in React](https://docs.univer.ai/guides/sheets/getting-started/integrations/react.md)
- **[Own test]** React 18.3.1 `<StrictMode>`, two instances on one page, each 501 rows x 50 columns, sort + filter presets, all chrome hidden: no console errors, no page errors, no external network requests; both rendered; after unmount 0 canvases and no leftover body nodes — packages: [@univerjs/preset-sheets-core](https://www.npmjs.com/package/@univerjs/preset-sheets-core)
- Multiple instances are supported by design (one dependency injector per instance) — [Univer DI article, in the docs bundle](https://docs.univer.ai/llms-full.txt)
- The multi-instance focus bug (typing goes to the wrong sheet) has occurred twice: reported in Feb 2025 ([#4620](https://github.com/dream-num/univer/issues/4620)) and again in 1.0.3 ([#7822](https://github.com/dream-num/univer/issues/7822)). Fixed in 1.0.4: "Fix editor focus when multiple Univer instances share a page" — [v1.0.4](https://github.com/dream-num/univer/releases/tag/v1.0.4)
- **[Own test]** In 1.7.0 two instances still produce **duplicate DOM ids** (`univer-doc-main-canvas`, `__editor___INTERNAL_EDITOR__DOCS_NORMAL`, and one more) — related: [#7822](https://github.com/dream-num/univer/issues/7822)
- Dispose: `UniverInstanceService.dispose()` skips non-current units and does not emit `unitDisposed$`. **Open** since 2 Dec 2026, reported on 1.6.2 — [#8484](https://github.com/dream-num/univer/issues/8484)
- A report of about 9 MB of heap kept per large workbook was **withdrawn by its author** after a longer measurement: no unbounded per-cycle leak — [#8482](https://github.com/dream-num/univer/issues/8482)
- Memory-leak fixes were still being shipped in 0.23.0, 0.24.0 and 0.25.0 (May 2026) — [releases](https://github.com/dream-num/univer/releases)

### Inferences

- With one workbook per instance (this use case), #8484 should matter little.
- React context (theme, i18n, zoolander providers) does not reach Univer's UI, because it is a separate root.
- Under Module Federation, share or bundle the subpaths too: Univer's code imports `react`, `react/jsx-runtime`, `react-dom` and `react-dom/client` (seen in the 1.7.0 files). `rxjs` would be a new dependency.

### Gaps

- React 19 was not tested first-hand; support is from the peer range and docs.

## Bundle size, lazy loading, worker

### Takeaway

This is the largest cost: about **1.8 MB gzipped (7.4 MB minified) of JavaScript before the first sheet shows**, with sort and filter. Sort and filter add only about 54 KiB gz; the core preset is the weight.

### Cited Findings

| Setup (React external)   | Initial JS min | Initial JS gz                | Lazy chunks                          | CSS min / gz |
| ------------------------ | -------------- | ---------------------------- | ------------------------------------ | ------------ |
| Univer core preset 1.7.0 | 7,222 KiB      | **1,779 KiB** (1,377 brotli) | 77 files, 4,850 KiB min / 999 KiB gz | 134 / 19 KiB |
| + sort + filter presets  | 7,437 KiB      | **1,833 KiB** (1,417 brotli) | same                                 | 135 / 20 KiB |

- The table is **[Own test]** with esbuild — packages: [@univerjs/presets](https://www.npmjs.com/package/@univerjs/presets), [@univerjs/preset-sheets-core](https://www.npmjs.com/package/@univerjs/preset-sheets-core)
- **[Own test]** Largest parts of the initial bundle, minified: `engine-formula` 1,860 KiB, `engine-render` 954, `ui` 843, `sheets-ui` 790, `docs-ui` 694, `core` 449, `sheets` 423. The lazy chunks inspected were language hyphenation files, loaded only when needed — [@univerjs/engine-render](https://www.npmjs.com/package/@univerjs/engine-render)
- User reports point the same way: "about ~10MB" added to an Angular build (Jan 2026, 0.10.10) — [#6502](https://github.com/dream-num/univer/issues/6502); "approximately 5MB" in 0.4.x, "doubled" by 0.5.4 (Jan 2025) — [#4525](https://github.com/dream-num/univer/issues/4525). These do not say whether the figures are minified or gzipped.
- npm unpacked sizes (**not** what a browser downloads): `@univerjs/ui` 25.6 MB, `@univerjs/core` 4.7 MB, `preset-sheets-core` wrapper 0.36 MB — [npm registry](https://registry.npmjs.org/@univerjs%2fui/latest)
- Plugin mode allows registering plugins later with `import()` after first render, and the docs show the pattern — [Installation, "Lazy loading plugins"](https://docs.univer.ai/guides/sheets/getting-started/installation.md)
- Web Worker: `workerURL` on the core preset moves **formula calculation** to a Worker. If filter is used, the filter plugin must also be registered in the Worker — [Web Workers](https://docs.univer.ai/guides/sheets/getting-started/worker.md)

### Inferences

- Load Univer with a dynamic `import()` only when a spreadsheet card is shown; never in the library's main entry.
- A Worker does not reduce the download and brings little for a 500 x 50 preview with no live formulas.
- Plugin mode without formula UI might be smaller, but `UniverFormulaEnginePlugin` is in the documented minimal plugin list, so the biggest part probably stays.

### Gaps

- Bundlephobia/pkg-size figures were not obtained; the own test replaces them. A smaller custom plugin set was not measured.

## Vite, Module Federation, duplicate packages, CSS/Tailwind, theming, compact embed

### Takeaway

Vite works, and all chrome can be switched off for a compact embed. Watch two things: Univer's stylesheet has a global `*` rule that overrides Tailwind 4 scrollbar utilities across the whole page, and dark mode puts a class on `<html>` that stays after unmount.

### Cited Findings

**Bundler and duplicates**

- Docs recommend a bundler with good ES Module support such as Vite — [Installation](https://docs.univer.ai/guides/sheets/getting-started/installation.md)
- No Univer issue mentions Module Federation (search returned 0) — [issue search](https://github.com/dream-num/univer/issues?q=module+federation)
- redi 1.1.3 (Univer's dependency injector) behaviour, read from its published code: creating the same identifier twice logs `Identifier "x" already exists. Returning the cached identifier decorator.` and **returns the cached one, it does not throw**; loading a second copy of redi in the browser logs `[redi]: You are loading scripts of redi more than once! This may cause undesired behavior…` — [@wendellhu/redi](https://www.npmjs.com/package/@wendellhu/redi)
- **[Own test]** A clean npm install of 1.7.0 gave exactly one copy of `@univerjs/core` and one of `redi` — [@univerjs/core](https://www.npmjs.com/package/@univerjs/core)

**CSS and Tailwind**

- Univer's utilities are prefixed (`univer-…`, `--univer-tw-…`). The older conflict with Tailwind 3/4 `--tw-*` variables (0.8.3) was closed on 1 Jul 2025 — [#5471](https://github.com/dream-num/univer/issues/5471)
- The 1.7.0 stylesheet has two page-wide rules: `*, :before, :after, ::backdrop { --univer-tw-…: … }` (harmless variables) and **`* { scrollbar-color: initial; scrollbar-width: initial; }`** — [preset-sheets-core lib/index.css](https://unpkg.com/@univerjs/preset-sheets-core@1.7.0/lib/index.css)
- **[Own test]** An element outside Univer, styled inside `@layer utilities` with `scrollbar-width: none`, changed to `auto` as soon as the Univer CSS was enabled. Unlayered rules beat layered ones, and Tailwind 4 utilities are layered — [preset-sheets-core lib/index.css](https://unpkg.com/@univerjs/preset-sheets-core@1.7.0/lib/index.css)
- Docs warn that a global reset such as Tailwind Preflight can make toolbar controls look unstyled; the fix is stylesheet order — [Framework overview](https://docs.univer.ai/guides/sheets/getting-started/integrations.md)

**Theming and dark mode**

- Theme = a JS object of colour scales passed to `createUniver`/`Univer`. Dark mode via `darkMode: true` or `univerAPI.toggleDarkMode(true)` — [Themes and Dark Mode](https://docs.univer.ai/guides/fundamentals/ui/themes.md)
- **[Own test]** Turning on dark mode in one instance adds class `univer-dark` to the page's `<html>` element, and it is **still there after that instance is unmounted** — [Themes and Dark Mode](https://docs.univer.ai/guides/fundamentals/ui/themes.md)

**Compact embed**

- Core preset options: `header`, `toolbar`, `formulaBar`, `contextMenu` (booleans), `footer: false` or per-part (`sheetBar`, `statisticBar`, `menus`, `zoomSlider`), `disableAutoFocus`, and per-item `menu` hiding — [Core features](https://docs.univer.ai/guides/sheets/features/core.md)
- **[Own test]** With all of these off, a 480 x 320 px box shows only column letters, row numbers and cells (about 12 rows x 4-5 columns). It also mounted without errors at 300 x 160 px — [Core features](https://docs.univer.ai/guides/sheets/features/core.md)
- The container needs an explicit height, otherwise "the canvas collapses to `0px`" — [Framework overview](https://docs.univer.ai/guides/sheets/getting-started/integrations.md)
- **[Own test]** The mouse wheel scrolls the sheet first; the page scrolls once the sheet reaches its end — [preset-sheets-core](https://www.npmjs.com/package/@univerjs/preset-sheets-core)
- Mobile support for Sheets is "experimental", and the core preset has no mobile option — [Installation](https://docs.univer.ai/guides/sheets/getting-started/installation.md)

### Inferences

- Importing the Univer CSS into its own cascade layer (for example `@import "…/index.css" layer(univer)`) should stop the scrollbar override. **Not tested.**
- With the remote's "one CSS file" set-up, Univer's CSS would load for every consumer page, not only pages with a sheet.
- CSS variables or Tailwind tokens cannot style the cells, since they are painted on canvas; a JS theme object must be built from the design tokens.
- Build target `chrome89` is above Univer's Chrome 88 baseline, so no conflict.
- Two federated remotes with different Univer versions on one page would trigger the redi warning. Keep Univer private to one remote.

### Gaps

- No official minimum size and no real Module Federation build were found or tested.

## Accessibility and testing

### Takeaway

Cells are pixels on a canvas. Screen readers, Testing Library and Playwright text queries cannot see any cell value. Tests must use Univer's API, mouse coordinates or screenshots.

### Cited Findings

- **[Own test]** With 500 rows shown, Playwright `getByText('Row 1')` found **0** elements, and the accessibility tree of the component was only `complementary` x2 and `region "Notifications"` x2: no grid, no rows, no cells — [preset-sheets-core](https://www.npmjs.com/package/@univerjs/preset-sheets-core)
- An axe-core report on 1.6.0 lists critical problems in Univer's own toolbar and footer (invalid ARIA on wrapper `div`s, buttons with no name). **Open** since 24 Nov 2026; it is about the chrome, not cells — [#8406](https://github.com/dream-num/univer/issues/8406)
- 0.24.0, 1.5.0 and 1.6.2 list keyboard and ARIA improvements for menus and ribbon — [releases](https://github.com/dream-num/univer/releases)
- The Univer Sheets docs bundle contains no statement on screen-reader support for cells and no conformance claim — [docs bundle](https://docs.univer.ai/llms-full.txt)
- **[Own test]** jsdom (no canvas package): writing and reading a cell through the API worked, but the UI failed with uncaught errors ("context is not support", "ResizeObserver is not defined", `baseVal` of undefined) and drew no canvas — [@univerjs/core](https://www.npmjs.com/package/@univerjs/core)
- **[Own test]** In a real browser a click on a row number was read back through the API as `{startRow:3, endRow:3, startColumn:0, endColumn:49}`, so browser tests can click by position and assert through the API — [Range & Selection](https://docs.univer.ai/guides/sheets/features/core/range-selection.md)

### Inferences

- If accessibility matters, the current HTML table grid is better, and Univer would need a separate accessible view of the data.
- Unit tests of the component would need Univer mocked; real coverage would move to browser story tests.

### Gaps

- Not tested with an actual screen reader.

## Performance on small and large sheets

### Takeaway

500 x 50 is trivial for the engine. The visible cost is start-up: about 0.4-0.5 s per mount after download, of which 300 ms is a fixed wait in Univer's code.

### Cited Findings

- A fixed 300 ms `setTimeout` runs before the first render and cannot be configured. The reporter timed a mount at 560 ms total, falling to 286 ms with the wait removed. **Open** — [#7988](https://github.com/dream-num/univer/issues/7988)
- **[Own test]** Two instances mounted together, 501 x 50 each: "Rendered" stage 395-572 ms after creation, "Steady" stage about 3.4-3.6 s, on a Mac with headless Chrome — related: [#7988](https://github.com/dream-num/univer/issues/7988)
- 1.0 added incremental scrolling redraw and faster bulk paste and calculation — [v1.0.0](https://github.com/dream-num/univer/releases/tag/v1.0.0)
- Performance reports for merged cells ([#6573](https://github.com/dream-num/univer/issues/6573), Feb 2026) and many hidden columns ([#5431](https://github.com/dream-num/univer/issues/5431), Jun 2025); both closed
- **Open bug**: cell content is invisible on Chrome 150 / macOS Apple Silicon, reported on 1.2.0 and 1.3.0, also on the official playground; no maintainer reply seen — [#7981](https://github.com/dream-num/univer/issues/7981). **[Own test]** Not reproduced with 1.7.0 on Chrome 159 on a Mac, but that was headless, so the graphics path may differ.

### Gaps

- No independent benchmark of the free version on very large sheets was found.

## Free alternatives for the same need

### Takeaway

For a read-only preview with sort, filter and "give me the selected rows", a data grid fits better than a spreadsheet editor. **TanStack Table** (about 30 KiB gz, MIT, headless, keeps the existing HTML and Tailwind markup) and **AG Grid Community** (about 309 KiB gz, MIT, ready-made UI) have all three needs free. No option here except the spreadsheet engines reads Excel itself, so SheetJS stays either way.

### Cited Findings

Versions, dates and licences are from the npm registry and GitHub API on 23 Dec 2026. "Size" = **[Own test]**, initial JS min / gz, React external.

| Library                        | Version, date                            | Licence                              | Sorting                                | Filtering                                                  | Selected rows returned                 | Reads Excel                                                                            | React 18.3                                                      | Size                             | Rendering       |
| ------------------------------ | ---------------------------------------- | ------------------------------------ | -------------------------------------- | ---------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------- | --------------- |
| **Univer** (free)              | 1.7.0, 2026-12-23                        | Apache-2.0                           | Yes                                    | Yes                                                        | As a cell range; map to rows yourself  | **PAID + server**                                                                      | Yes                                                             | 7,437 / 1,833 KiB                | Canvas          |
| **TanStack Table** (+ Virtual) | 9.3.7, 2026-12-22                        | MIT                                  | Yes                                    | Yes (you build the UI)                                     | Yes, row objects                       | No                                                                                     | Yes (`>=18`)                                                    | 99 / 30 KiB                      | None, your HTML |
| **AG Grid Community**          | 37.0.0, 2026-12-09                       | MIT                                  | Yes, multi-column                      | Text, number, date; checkbox-list "Set Filter" is **PAID** | Yes                                    | No; docs show using `xlsx`                                                             | Yes (17-19)                                                     | 1,087 / 309 KiB (needed modules) | HTML            |
| **react-data-grid** (Comcast)  | 7.0.0-beta.64, 2026-11-05                | MIT                                  | Header UI and state; you sort the rows | Not built in                                               | Yes, `selectedRows` keys               | No                                                                                     | **Latest needs React 19.2+**; last for 18 is beta.48 (Feb 2025) | 63 / 24 KiB                      | HTML            |
| **Glide Data Grid**            | 6.0.3, 2024-02-03 (6.0.4 alpha Oct 2025) | MIT                                  | You build it                           | You build it                                               | Yes, multi-select rows                 | No                                                                                     | Yes (16-18)                                                     | 296 / 99 KiB                     | Canvas          |
| **RevoGrid**                   | 4.35.0, 2026-12-15                       | MIT                                  | Yes                                    | Yes                                                        | **PAID** (Row Selection is marked Pro) | Not found; Excel export is PAID                                                        | Wrapper has no peer range                                       | 204 / 73 KiB                     | HTML            |
| **FortuneSheet**               | 1.0.4, 2025-11-06                        | MIT                                  | Yes                                    | Yes                                                        | As a cell range (`getSelection`)       | Yes, `.xlsx`/`.csv` with free plugin `@corbe30/fortune-excel` 2.3.5; `.xls` not listed | Yes (`>=18.2`)                                                  | 3,576 / 597 KiB                  | Canvas          |
| **Jspreadsheet CE**            | 5.0.4, 2025-08-25                        | MIT (repo); npm has no licence field | Yes (not re-checked)                   | Yes, basic; multi-column filters are **PAID**              | Yes, `getSelectedRows()` row numbers   | Not found in CE                                                                        | Wrapper 5.0.2                                                   | not measured                     | HTML            |
| **IronCalc**                   | 0.9.1, 2026-10-21                        | MIT or Apache-2.0                    | Request still open                     | Merged Dec 2026, **not in a release yet**                  | Not checked                            | Engine reads `.xlsx`; browser route not verified                                       | Yes (18-19)                                                     | not measured                     | not checked     |
| **x-spreadsheet**              | 1.1.9, 2021-05-20                        | MIT                                  | Not checked                            | Not checked                                                | Not checked                            | Not checked                                                                            | Not React                                                       | not measured                     | Canvas          |
| **Handsontable**               | 19.0.0, 2026-11-26                       | **PAID for commercial use**          | Yes                                    | Yes                                                        | Yes                                    | No                                                                                     | Yes (`>=18`)                                                    | not measured                     | HTML            |

Sources and details per library:

- **TanStack Table**: v9.0.0 released 2026-08-04, a major version after v8 (8.21.3, Apr 2025), so many online examples are for v8 — [npm registry](https://registry.npmjs.org/@tanstack%2freact-table). Row selection: `getSelectedRowModel()` returns the selected rows, `getFilteredSelectedRowModel()` those still visible after filtering; the v8 `onRowSelectionChange` pattern still works — [Row selection guide](https://tanstack.com/table/latest/docs/framework/react/guide/row-selection)
- **AG Grid**: Community is MIT; Enterprise needs a commercial EULA — [Community vs Enterprise](https://www.ag-grid.com/react-data-grid/community-vs-enterprise/). `RowSelectionModule`, `TextFilterModule`, `NumberFilterModule`, `DateFilterModule` and `CsvExportModule` are exported by the free package 37.0.0; no Set Filter module was found there — [ag-grid-community](https://www.npmjs.com/package/ag-grid-community). Multi-column sort works in an example that uses only `ag-grid-community` — [Row sorting](https://www.ag-grid.com/react-data-grid/row-sorting/). Excel import is shown with the third-party `xlsx` library — [Excel import](https://www.ag-grid.com/react-data-grid/excel-import/). Targets WCAG 2.2 AA — [Accessibility](https://www.ag-grid.com/react-data-grid/accessibility/)
- **react-data-grid**: peer range `^19.2`; beta.48 (2025-02-13) was the last with `^18.0` — [npm registry](https://registry.npmjs.org/react-data-grid). Features — [README](https://github.com/Comcast/react-data-grid#readme)
- **Glide**: "Filtering and sorting are something you would have to implement with your data source"; accessibility: "none of the primary developers are accessibility users so there are likely flaws" — [README](https://github.com/glideapps/glide-data-grid#readme). No stable release since Feb 2024 — [npm registry](https://registry.npmjs.org/@glideapps%2fglide-data-grid)
- **RevoGrid**: free sorting and filtering, Pro Excel export — [README](https://github.com/revolist/revogrid#readme); "Row Selection Pro" in the docs menu — [guide](https://rv-grid.com/guide/)
- **FortuneSheet**: features and Excel plugin — [README](https://github.com/ruilisi/fortune-sheet#readme); `getSelection()` — [API](https://ruilisi.github.io/fortune-sheet-docs/guide/api.html); plugin formats — [FortuneExcel](https://github.com/corbe30/FortuneExcel). No release for 13 months; last push 15 Dec 2025 — [GitHub API](https://api.github.com/repos/ruilisi/fortune-sheet)
- **Jspreadsheet CE**: [filters, CE vs Pro](https://bossanova.uk/jspreadsheet/docs/filters), [selection API](https://bossanova.uk/jspreadsheet/docs/selection). Note: the npm package named `jspreadsheet` (13.1.0) is a different, separate package.
- **IronCalc**: open request "Table sorting and filtering" — [#288](https://github.com/ironcalc/IronCalc/issues/288); auto filters merged 15 Dec 2026 — [#1940](https://github.com/ironcalc/IronCalc/pull/1940); xlsx reader and writer in the main repository — [README](https://github.com/ironcalc/IronCalc#readme)
- **x-spreadsheet**: last npm release May 2021, last push Aug 2024 — [npm registry](https://registry.npmjs.org/x-data-spreadsheet), [GitHub API](https://api.github.com/repos/myliang/x-spreadsheet)
- **Handsontable**: free only for non-commercial use, by application, key valid one year, with a "Powered by" bar — [Software license](https://handsontable.com/docs/react-data-grid/software-license/). Since 19.0 the old `non-commercial-and-evaluation` key shows an invalid-key warning — [License key](https://handsontable.com/docs/react-data-grid/license-key/)

**File parser context**

- `xlsx` on npm is still 0.18.5 (2022); the current Community Edition, 0.20.3, is only on SheetJS's own CDN — [npm registry](https://registry.npmjs.org/xlsx), [SheetJS CDN](https://cdn.sheetjs.com/xlsx-latest/package/package.json)
- **[Own test]** `xlsx` 0.18.5 (`read` + `utils`) is 330 / 111 KiB — [xlsx on npm](https://www.npmjs.com/package/xlsx)

### Inferences

- Against the current grid, TanStack Table adds the least: roughly 1/60 of Univer's download, real DOM (so existing tests, Tailwind and screen readers keep working), and row-based selection.
- AG Grid Community is the option if ready-made filter menus are wanted without building UI.
- Univer or FortuneSheet make sense only if users must see or edit the file as a real spreadsheet (formulas, merged cells, cell styles).
- Sorting in a spreadsheet engine moves cell values, so "selected rows" are positions on the sheet. A stable row id must be carried in the data to map back to the source rows. In TanStack and AG Grid, selection follows the row.

### Gaps

- Alternatives were checked from docs, packages and size builds only; none was run with this data.
- Jspreadsheet CE sorting, x-spreadsheet features and Handsontable's feature list were not re-checked in current docs; they fail on other grounds (paid tier, maintenance, licence).
- AG Grid's selection callback names were not re-read in the docs.
