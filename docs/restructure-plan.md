# znode revamp plan

**Status:** approved 2026-12-09 · Phases 0–9 done (Phase 5 reviewed and approved 2026-12-09) · **Baseline:** [architecture-analysis.md](./architecture-analysis.md)

## Context

znode is the component library for **interactive cards in a chat session**: the user answers the agent through these cards instead of a text box. zoolander renders the components dynamically from JSON and owns **all** orchestration: the card, the submit, storing answers and the card/answer protocol. znode ships **components only**.

The analysis in `docs/architecture-analysis.md` found:

- Every component has its own I/O shape (`onAnswer` with different arguments, `onOther`, `onDirtyChange`, `registerCommit`, …).
- Orchestration code (card spec, event log, submission types) lives in a component library.
- Many components have nothing to do with chat cards.
- Components sit in the wrong tier.
- Storybook stories are hand-built layouts that don't show the real components.
- LLM metadata is copied by hand from the code.

Decisions confirmed by you:

1. **No orchestration in znode.** The card spec, event log, submit, answer protocol and renderer all live in zoolander.
2. **Remove** deprecated components and files, and anything not needed for interactive chat cards.
3. Components hold **no card or answer-protocol logic**. The block-registry vs field-centric question is zoolander's.
4. **Tier rule, applied strictly:**
   - An atom uses no other library component.
   - A molecule is built from atoms.
   - An organism is built from molecules (and atoms).
5. **Rename** ChoiceList→SingleSelect, TabbedMultiSelect→MultiSelect, DateRangePicker→DateRange, FileSourcePicker→FileUpload.
6. **Value:** the initial `value` comes from JSON (it may be absent). After that the component keeps its own state, and every change sends the full data up.
7. **Files:** FileUpload just sends the selected file data up. zoolander handles the upload.
8. **Storybook:** clean it up completely. No chat-column frame (that belongs to zoolander). Show components as they are.
9. TypeBox only, never zod. Consistent prop names. `schemas/chat-llm-metadata.json` is generated from the code.
10. **Rule for removing a component:**
    - Remove it if it's useless for interactive cards.
    - If it's removed on the grounds that "it can be built from other components", building it from JSON must be **trivial**: a flat list of existing fields with no special layout. Otherwise **keep it** as a component, so the layout stays right.

## The single component contract

**Props in**

- JSON data described by one TypeBox `PropsSchema` per component.
- Fields share a base: `fieldName` (required), `label`, `description`, `required`, `disabled`, `readOnly`, `value` (initial value).

**Events out: exactly two callbacks on every component**

```ts
onChange?(e: { fieldName; component; value /* full current value */; trigger: 'input' | 'commit'; valid; issues? })
onError?(e: { fieldName?; component; componentChain: string[]; kind: 'props' | 'runtime'; path; message })
```

**Rules**

- Components never submit the card.
- `onChange` also carries `trigger: 'select'`: what the user pointed at (`{ text, anchorId }` or null), not an answer. See the contract doc, "Events out".
- Internal cases (tabs, search, "Other", expanding rows) all end up as the same `onChange` carrying the full value.
- When a parent composes a child, the parent consumes the child's `onChange` and emits its own full value.
- Child errors are passed up unchanged, with the child added to `componentChain`.

**Enforced by `defineComponent({ name, tier, category, propsSchema, valueSchema, meta, render })`**

1. **Checks props** with a compiled TypeBox validator. On failure it calls `onError` once (in an effect, not during render) and renders nothing; the host decides what to show (it may use `FieldErrorState`). It never throws.
2. **Catches runtime errors** with an error boundary and reports them as `kind: 'runtime'`.
3. **Gives the inner render `emit(value, trigger)`.** This adds `fieldName` and `component`, and computes `valid`/`issues` from `valueSchema` and `required`.
4. **Gives composed children a `child(name)` helper**, which wires the nested `onChange` and `onError` as described above.
5. **Attaches `propsSchema`, `valueSchema` and `meta`** as statics, used by the metadata generator and the story tests.

Categories:

- **field:** holds a value.
- **action:** Button; emits its `value` with trigger `commit`.
- **display:** `onError`, and `onChange` only for `select`.

**Naming table** (enforced by a check)

| Concept                     | Use                                         | Instead of                                      |
| --------------------------- | ------------------------------------------- | ----------------------------------------------- |
| Storage key                 | `fieldName`                                 | `blockId`                                       |
| Question or heading         | `label`                                     | `title`, `heading`, `legend`                    |
| Helper text                 | `description`                               | `footerHint`, `subLabel`                        |
| Choices                     | `options`                                   | `items`, `presets`, `slots`                     |
| One choice                  | `{ value, label, description?, disabled? }` | mixed `id` / `value`                            |
| Answer                      | `value`                                     | `selectedIds`, `draft`, `checked`, `stagedName` |
| Free-text alternative       | `allowOther` / `otherLabel`                 | `other: {…}`, `otherOptionLabel`                |
| Sub-part text               | `<part><Prop>` (e.g. `searchPlaceholder`)   | —                                               |
| Capability / display toggle | `allow<X>` / `show<X>`                      | —                                               |
| Callbacks                   | `onChange`, `onError` only                  | `onAnswer`, `onOther`, `onDirtyChange`, …       |

**Reuse from the current code** (adapt rather than rewrite):

| Existing                                                                                                                                         | Reuse for                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `formatFirstValidationDetail` and `propsWithoutFunctions` in `src/chat-session/protocol/validateChatProps.ts`                                    | The props check                                                                      |
| `componentChain` handling in `protocol/ChatPropsValidationError.ts` and `NestChatBlockDiagnostics` in `protocol/ChatBlockDiagnosticsContext.tsx` | The `child()` helper and error bubbling                                              |
| `IsoDateString` and `OptionalString` in `protocol/typebox-helpers.ts`                                                                            | Schema helpers                                                                       |
| `protocol/dateRangeValidation.ts`                                                                                                                | DateRange value issues                                                               |
| `_internal/optionShortcuts.ts`                                                                                                                   | Number shortcuts. Scope the listener to the component's own subtree, not `document`. |

## Component inventory (target)

### Atoms: use no other library component

| Component       | Category | Notes                                                                                                                                                                                                                                                                                                                |
| --------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button          | action   |                                                                                                                                                                                                                                                                                                                      |
| Checkbox        | field    |                                                                                                                                                                                                                                                                                                                      |
| Input           | field    |                                                                                                                                                                                                                                                                                                                      |
| Textarea        | field    |                                                                                                                                                                                                                                                                                                                      |
| Select          | field    | Radix                                                                                                                                                                                                                                                                                                                |
| RadioGroup      | field    |                                                                                                                                                                                                                                                                                                                      |
| PillTabs        | field    | value = active tab                                                                                                                                                                                                                                                                                                   |
| DateField       | field    | Drop the optional `calendarButtonLabel` Button so it stays an atom                                                                                                                                                                                                                                                   |
| Command         | field    | Moved from `src/primitives/command.tsx` (cmdk)                                                                                                                                                                                                                                                                       |
| Popover         | display  |                                                                                                                                                                                                                                                                                                                      |
| Label           | display  |                                                                                                                                                                                                                                                                                                                      |
| Kbd             | display  |                                                                                                                                                                                                                                                                                                                      |
| Separator       | display  |                                                                                                                                                                                                                                                                                                                      |
| Skeleton        | display  |                                                                                                                                                                                                                                                                                                                      |
| CardIcon        | display  |                                                                                                                                                                                                                                                                                                                      |
| ChatCardSurface | display  |                                                                                                                                                                                                                                                                                                                      |
| FileDropTarget  | field    | The Figma drop area (58px dashed box). Click or Enter/Space opens the picker; drops are handled on the box with a drag highlight, and `accept`/`maxSize` are applied to dropped files too. value = the files as data, the shape FileUpload uses. Field since 0.3.0 (was display-only); FileUpload composes its Base. |
| ActivityDetails | display  | Label–value summary grid, for confirm and review cards. A grid can't be built from Label atoms in JSON, so it's kept. Props become `items: { label, value }[]` instead of tuple `rows`.                                                                                                                              |
| StatusBadge     | display  | A short status with a tone (`neutral`, `success`, `warning`, `danger`, `brand`). Added in 0.3.0 for the results and evidence designs.                                                                                                                                                                                |
| SummaryMetrics  | display  | One to four label–value metrics, `boxed` or `plain`. Added in 0.3.0.                                                                                                                                                                                                                                                 |
| FileTile        | display  | A file as a `tile`, `row` or `chip`, with an optional host `downloadUrl`; its Base can make the name a button that opens the file. Added in 0.3.0 as FileAttachment; renamed when FileAttachment became an organism (note 22). Not LLM-facing: FileAttachment, FileUpload and EmailDraft compose its Base.           |
| SidePanel       | —        | Layout part (notes 22 and 25): a panel beside the chat, resized by its edge (note 26), with a heading and a close button. Takes any content. Exported, with SidePanelContainer.                                                                                                                                      |
| StepList        | display  | Numbered steps joined by a line, each with an optional muted description; `collapsible` folds them under `label`. Added in 0.3.0 from the Valyx design app's workflow review.                                                                                                                                        |
| EmailMessage    | display  | A received email: subject, a muted "sender · email · received" line and the plain-text body with line breaks kept. Added in 0.3.0 for quoted customer replies.                                                                                                                                                       |

### Molecules: built from atoms

| Component                             | Built from                              | Category | Notes                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------- | --------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ChatCardHeader**                    | CardIcon                                | display  | Moved from atoms                                                                                                                                                                                                                                                                                                        |
| **ChoiceOptionsList**                 | Button, Kbd, Input                      | field    | ChoiceOptionRow and ChoiceOptionTextRow become internal parts in its folder, not separate exports                                                                                                                                                                                                                       |
| **DateRangeFields**                   | DateField, Label                        | field    |                                                                                                                                                                                                                                                                                                                         |
| **CheckboxList**                      | Checkbox, Input                         | field    | Merges MultiSelectList and ScopedSearchCheckboxList into one component with an optional `searchable` prop. This fixes the molecule→molecule chain.                                                                                                                                                                      |
| **Combobox**                          | Popover, Command                        | field    | Moved from atoms; searchable multi-select                                                                                                                                                                                                                                                                               |
| **SelectCombobox**                    | Popover, Command                        | field    | Moved from atoms; searchable single-select, split into its own folder                                                                                                                                                                                                                                                   |
| **FileUpload** (was FileSourcePicker) | FileDropTarget, Input, Button, CardIcon | field    | value = the selected file data, sent up as-is                                                                                                                                                                                                                                                                           |
| **VerificationCode**                  | Input                                   | field    | Added in 0.3.0: a one-time code beside the host's `challenge` reference. The value is sensitive.                                                                                                                                                                                                                        |
| **DataTableBase**                     | StatusBadge, Checkbox                   | —        | Layout part (note 28): the table of DataTable, ResultsTable, EvidencePanel, RecipientReview and ReconciliationSummary, with row selection, row activation, a header slot and links to files.                                                                                                                            |
| **FilterMenu**                        | Popover, Input, Checkbox, Button        | field    | Added in 0.3.0. Ticking only stages a choice; **Apply** commits it (the one in-component action that is not a card submit).                                                                                                                                                                                             |
| **RecipientInput**                    | Input, Button                           | field    | Added in 0.3.0. Email chips; Enter, comma or blur adds an address, invalid text stays in the field. `appearance: 'row'` is one line of a larger form.                                                                                                                                                                   |
| **RichTextEditor**                    | Button, Input, Popover                  | field    | Added in 0.3.0, built on Tiptap. Value is HTML limited to the editor's schema; `variables` turn on a "/" menu and `{{name}}` chips; a host `revision` replaces the text as one undoable step.                                                                                                                           |
| **Spreadsheet**                       | Button, Input                           | field    | Added in 0.3.0. Excel-style worksheet: cell address and value bar, pinned first row, sheet tabs, download. Shows `value` or reads a host `src` (.xlsx/.xls/.csv) with SheetJS; Univer draws the grid (note 27), with sorting, filtering and row selection. Read-only unless `allowEdit`; edits send the whole workbook. |
| **SummaryCards**                      | Button                                  | field    | Added in 0.3.0 (Figma "Ledger review"). Side-by-side cards with a header, label–value `lines` and an optional button; the button sends the card's `value`, also when read-only, because it only opens a reading.                                                                                                        |
| **BalanceBreakdown**                  | Button                                  | field    | Added in 0.3.0 (Figma "Ledger reconciliation / Summary"). One balance: amount `lines` with an optional row `count` link and a closing total. Pressing a count sends the line's `value`, also when read-only.                                                                                                            |
| **MatchingRules**                     | Button, Checkbox, Select                | field    | Added in 0.3.0 (Figma "Matching rules"). Ordered rule cards pairing a left and a right column; add, delete, switch off and reorder (drag or arrow keys, announced). Host `coverage` and `summary` lines. `readOnly` is the confirmed card. An enabled rule needs both columns.                                          |
| **ListEditor**                        | Input, Button                           | field    | Added in 0.3.0 from the Valyx design app's "Edit difference categories". One field per item with delete and add; blank and repeated items (case-insensitive) are issues. value = `string[]`.                                                                                                                            |

### Organisms: built from molecules (and atoms)

| Component          | Was                      | Built from                                        | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------ | ------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SingleSelect**   | ChoiceList               | ChoiceOptionsList                                 | Drop the `expandable/dateRange` option kind (DateRange covers it). `buildChoiceListItems.tsx` folds in.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **MultiSelect**    | TabbedMultiSelect        | PillTabs, CheckboxList, ChoiceOptionsList         | Group rows and "Other" use ChoiceOptionsList. Remove `submitVariant`, `registerCommit` and the inline submit.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **DateRange**      | DateRangePicker          | ChoiceOptionsList, DateRangeFields                | Remove its own submit button.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **ConnectionForm** | ConnectionForm (reduced) | ChoiceOptionsList, Input, Label, Checkbox, Button | **Kept:** pick a saved credential, or expand "Enter new credentials" (username, password with show/hide, optional "save as" name). The conditional rows and expanding panel can't be built from JSON. <br>value = `{ method: 'saved', credential } \| { method: 'new', username, password, saveAs? } \| { method: 'upload' }`. <br>**Removed parts:** <br>• The simulated sign-in dialog, with hardcoded "Connection simulation" copy, fake PAN and fake steps. It's demo-only and useless in the product. <br>• The "Connect securely / Upload instead" choice, which a SingleSelect with 2 options reproduces trivially. <br>• `savedAccounts[].password`: the credential options become `{ value, label }` only. |

| **EmailDraft** | EmailDraft (molecule) | RecipientInput, RichTextEditor, FileTile, Input, Select, Popover | **Moved up in 0.3.0** (it now composes molecules). To with Cc/Bcc, subject, rich-text body, attachments, an Improve menu (`improveOptions` → `improve` in the value; the host answers with `revision`), and a shared email (`variables`, host `recipients`, per-recipient preview and `overrides`). value = `{ to, cc, bcc, subject, message, attachments, improve?, overrides? }`. |
| **DataTable** | DataTable (molecule) | DataTableBase, Spreadsheet | Added in 0.3.0, moved up in 1.0.x (note 28). Display only. Typed columns and rows; a cell with `href` links to a file, and with `isPreviewable` an Excel or CSV file opens in the side panel. |
| **ResultsTable** | — | SummaryMetrics, DataTableBase, FilterMenu, Input, Button | Added in 0.3.0. Search, per-column filters, open a row, Edit and a host download link; every part is optional. value = `{ search, filters, row?, action? }`. |
| **EvidencePanel** | — | SummaryMetrics, StatusBadge, DataTableBase, Button | Added in 0.3.0. Display only: a summary box and table sections. The worksheet views of the same Figma family are Spreadsheet. |
| **RecipientReview** | — | DataTableBase, FilterMenu, Input | Added in 0.3.0. Pick recipients from a searchable, status-filtered table. value = `string[]`. |
| **FileAttachment** | FileAttachment (atom) | FileTile, SidePanel, Spreadsheet | Moved up in 0.3.x (note 22). Display only. An .xlsx, .xls or .csv file with `src`, a path on Valyx's file route (note 23), opens in a SidePanel as a read-only Spreadsheet with its download; any other file only downloads. |
| **ReconciliationSummary** | — | BalanceBreakdown, DataTableBase, Button | Added in 0.3.0 (Figma "Ledger reconciliation / Summary"). A balance card per ledger, the differences in a DataTable as it is, a closing-difference box and a host `downloadUrl`. value = `"<ledger>:<line>"` for the rows opened last. |
Organisms render **no outer card surface**; the card frame is zoolander's (it can use ChatCardSurface and ChatCardHeader). `BlockPrompt` is removed; each component shows its own `label`.

### Removed

Each removal is tagged by the rule in Context, item 10: **useless** (not needed for interactive cards), **trivial** (rebuilding it from JSON is trivial) or **duplicate**.

| What                                                                                                                                                                                                                                        | Tag                 | Why                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **EmailDraftCard**                                                                                                                                                                                                                          | duplicate           | Same component as StructuredForm, which becomes EmailDraft                                                                                                                                      |
| ConnectionForm's demo dialog and its portal/upload chooser                                                                                                                                                                                  | useless / trivial   | See the ConnectionForm row above                                                                                                                                                                |
| `buildChoiceListItems.tsx`                                                                                                                                                                                                                  | —                   | Folded into SingleSelect                                                                                                                                                                        |
| SingleSelect's `expandable/dateRange` option kind                                                                                                                                                                                           | trivial             | DateRange already provides presets plus a custom range                                                                                                                                          |
| **QuestionFrame** (molecule and organism)                                                                                                                                                                                                   | useless             | Focus and scroll belong to the host card                                                                                                                                                        |
| **BlockPrompt**                                                                                                                                                                                                                             | trivial             | Each component renders its own `label`                                                                                                                                                          |
| Transcript and app chrome: **UserMessage, AssistantText, ChatRailEntry, ChatTitle, NeedsAttention** (+ `_internal/agentChats.ts`), **DiscardChangesDialog**, **ShimmerText**                                                                | useless             | They render the conversation, not cards that collect answers; zoolander owns them                                                                                                               |
| Atoms **Card, Dialog, AlertDialog, DropdownMenu, Tooltip, ScrollArea, ButtonGroup, InputGroup, Disclosure** (with FormGroup / StatusMessage)                                                                                                | useless             | Not used by any kept component (Dialog and ButtonGroup were used only by ConnectionForm's demo dialog)                                                                                          |
| `src/primitives/` (everything)                                                                                                                                                                                                              | useless / duplicate | Deprecated re-exports plus app-shell components: data-grid, side-panel, sheet, context-menu, json-cell, calendar, switch, toggle, logo-avatar, panel-presence-context, overlay and dropdown CSS |
| `src/hooks/`, and `lib/` files `dateTime.ts`, `listingRefresh.ts`, `panelPresence.ts`                                                                                                                                                       | useless             | Used only by the shell                                                                                                                                                                          |
| `src/types/dateTime.ts`, if unused afterwards                                                                                                                                                                                               | useless             | —                                                                                                                                                                                               |
| `src/assets/`, `src/chat-session/domain/`, `src/storybook/*Fixtures.ts`                                                                                                                                                                     | useless             | Shell or fixture-only                                                                                                                                                                           |
| Orchestration in `protocol/`: `types.ts` (InteractionCardSpec, BlockChange, InteractionSubmission), `schemas/interaction-card.ts`, `ChatBlockDiagnosticsContext`, `withValidatedProps`                                                      | useless             | Card logic belongs to zoolander                                                                                                                                                                 |
| CSS no longer referenced (likely `tables.css`, `search-skeleton.css`, `dev-tools-motion.css`)                                                                                                                                               | useless             | Verify by grep before deleting                                                                                                                                                                  |
| `scripts/`: every registry, LLM-schema and verify `.mjs`/`.sh`                                                                                                                                                                              | useless             | Keep only `sync-hugeicons-shims.mjs`, then re-run it                                                                                                                                            |
| `schemas/`: all files except `chat-llm-metadata.json` (regenerated), plus `samples/` and `tmp/`                                                                                                                                             | useless             | These are card, session and user-event samples, which are orchestration                                                                                                                         |
| `docs/`: all current docs except `architecture-analysis.md` (baseline)                                                                                                                                                                      | useless             | Replaced by a new README and contract doc                                                                                                                                                       |
| Root: `debug-storybook.log`, `verify-results.tsv`                                                                                                                                                                                           | useless             | —                                                                                                                                                                                               |
| **Dependencies:** `xlsx`, `pdfjs-dist`, `voice-glow`, `date-fns`, `react-day-picker`, `@tanstack/react-table`, `sonner`, `@radix-ui/react-{checkbox,radio-group,context-menu,toggle,dropdown-menu,dialog,alert-dialog,tooltip,scroll-area}` | useless             | Confirm each is unused at removal time                                                                                                                                                          |

## Target structure

```
src/
  contract/        defineComponent, field-base + event schemas/types, ErrorBoundary,
                   FieldErrorState, child(), typebox helpers
  components/
    atoms/<Name>/  molecules/<Name>/  organisms/<Name>/
      <Name>.tsx  <Name>.schema.ts (Props, Value, meta)  <Name>.stories.tsx  <Name>.test.tsx  index.ts
  lib/  styles/  shims/  test-utils/
  index.ts  federation.ts
.storybook/  main.ts  preview.tsx  Introduction.mdx  Contract.mdx  Foundations.mdx
scripts/  sync-hugeicons-shims.mjs  llm-metadata.test.ts  conventions.test.ts
schemas/  chat-llm-metadata.json   (generated)
```

**Package exports:**

- `.` and `./ChatUI` (the Module Federation expose): components + contract types
- `./styles.css`
- `./schemas/chat-llm-metadata.json`
- `./remote`

Drop the `./protocol` export and the card schema exports.

## Storybook

- **Sidebar:** Introduction → Contract → Foundations → Organisms/`<Name>` → Molecules/`<Name>` → Atoms/`<Name>`.
- **One story file per component**, kept next to it. No pattern groups, no `id` overrides, no story files outside component folders except the 3 MDX pages.
- **`preview.tsx`:** theme toggle and global styles only. No chat column, no fake card, no TooltipProvider or Toaster.
- **Stories use `args` only.** `render` is allowed only for overlays that need a trigger.
- **Delete:** `src/storybook/StoryCardDecorator.tsx`, `molecules/stories/*` (8 files), `organisms/Registry.stories.tsx`, and today's 26 custom-`render` atom stories (rewritten).
- **Required stories:**

  | Story        | Fields | Actions | Display |
  | ------------ | ------ | ------- | ------- |
  | Default      | ✓      | ✓       | ✓       |
  | WithValue    | ✓      |         |         |
  | Required     | ✓      |         |         |
  | Disabled     | ✓      | ✓       |         |
  | ReadOnly     | ✓      |         |         |
  | InvalidProps | ✓      | ✓       | ✓       |

  Plus component-specific states where needed.

- **Play functions:** `Default` asserts the exact `onChange` event; `InvalidProps` asserts the `onError` event.
- **Shared test:** every story's `args` must pass `Value.Check` against the component's attached `propsSchema`.

## LLM metadata

- **`scripts/llm-metadata.test.ts`** (runs in Vitest, so the `@/` alias works and no new tools are needed):
  - Reads the statics of every component whose `meta.llm` is true.
  - Builds the metadata: a short contract preface, a component decision guide, and per component the name, tier, category, description, whenToUse, `propsSchema` (no callbacks), `valueSchema` and an example (taken from the `Default` story args).
  - `npm run metadata` writes it (with `UPDATE_METADATA=1`). `npm test` fails if the committed file differs.
- **LLM-facing components:**
  - SingleSelect, MultiSelect, DateRange, ConnectionForm
  - EmailDraft, ResultsTable, EvidencePanel, RecipientReview, ReconciliationSummary, FileAttachment, DataTable
  - FileUpload, CheckboxList, Combobox, SelectCombobox, DateRangeFields, FilterMenu, VerificationCode, RecipientInput, RichTextEditor, Spreadsheet, SummaryCards, BalanceBreakdown, MatchingRules, ListEditor
  - Input, Textarea, Select, RadioGroup, Checkbox, DateField, Button, ActivityDetails, StatusBadge, SummaryMetrics, StepList, EmailMessage
- **Not LLM-facing:** display and internal pieces (Popover, Command, SidePanel, Kbd, Label, Separator, Skeleton, CardIcon, FileTile, ChatCardSurface, ChatCardHeader, FileDropTarget, PillTabs, ChoiceOptionsList).
- **Host-supplied props** are marked `{ 'x-host': true }` in the TypeBox schema and left out of the LLM metadata, at any depth (e.g. `attachments[].downloadUrl`). zoolander fills them; the model never sees or invents them. Example: ConnectionForm's saved-credential options.
- **Sensitive value parts** are marked `{ 'x-sensitive': true }` in the `ValueSchema`, so zoolander knows not to forward them to the model. Example: ConnectionForm's `password`. The component still sends them up like any other data.
- **No card envelope.** It's zoolander's.
- **`scripts/conventions.test.ts`** fails on:
  - banned prop names, or callbacks other than `onChange` / `onError`
  - any zod import
  - imports from `@/primitives`
  - tier-rule violations, checked from the import graph

## Execution phases

Each phase ends green on `npm run check` and `npm run test:stories`.

| Phase                          | Work                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0. Docs**                    | Rewrite `docs/restructure-plan.md` to this plan. Update `.claude/CLAUDE.md` to match (no orchestration, tier rule, no chat column).                                                                                                                                                                                                                                                                                                                 |
| **1. Purge**                   | Delete everything in the Removed table. Repoint the remaining imports from `@/primitives/*` to the atoms. Remove the dependencies and run `npm install`. Re-run `hugeicons-shim:sync`. Update `package.json` scripts and exports.                                                                                                                                                                                                                   |
| **2. Re-tier**                 | Move `src/chat-session/*` to `src/components/{atoms,molecules,organisms}`. Do the moves and merges: ChatCardHeader, Combobox and SelectCombobox, CheckboxList, the ChoiceOptionsList parts, Command, DateField without Button, FileUpload and StructuredForm→EmailDraft to molecules, and ActivityDetails to atoms. Cut ConnectionForm down to the credential picker. Apply the renames. `protocol/` becomes `contract/` (validation helpers only). |
| **3. Contract**                | Build `defineComponent`, the event schemas, the error boundary, `FieldErrorState` and `child()`. Unit tests: props error → `onError` + nothing rendered; runtime error; error chain across 3 levels; emitted value, `valid` and `issues`.                                                                                                                                                                                                           |
| **4. Storybook foundation**    | New `main.ts`/`preview.tsx` and the 3 MDX pages, plus the shared args-vs-schema test.                                                                                                                                                                                                                                                                                                                                                               |
| **5. Reference: SingleSelect** | Migrate it end to end: contract, naming, stories, tests. **Stop for your review.**                                                                                                                                                                                                                                                                                                                                                                  |
| **6–8. Migrate**               | Atoms, then molecules, then MultiSelect and DateRange, each against the definition of done.                                                                                                                                                                                                                                                                                                                                                         |
| **9. Metadata + release**      | Metadata and conventions tests; regenerate `chat-llm-metadata.json`; new README and `docs/component-contract.md`; version 0.2.0 (breaking).                                                                                                                                                                                                                                                                                                         |

**Definition of done (each component):**

- Built with `defineComponent`.
- Only `onChange` and `onError` as callbacks.
- TypeBox `PropsSchema`, `ValueSchema` (fields) and `meta`.
- Passes the conventions test.
- Has the required stories with play functions.
- Unit test for the props error and nested error chain.
- In the metadata if LLM-facing.

## Verification

- **`npm run check`:** typecheck, lint (zod ban stays), Prettier and unit tests, including the contract, conventions and metadata-drift tests.
- **`npm run test:stories`** / `npx storybook tools test run`: every story renders, play functions assert the events, and a11y checks pass.
- **`npm run build`:** the Module Federation remote and type declarations build, and `dist/index.d.ts` exports only the target components and contract types.
- **Greps return nothing:**
  - `@/primitives`
  - `onAnswer|onOther|onDirtyChange|registerCommit|InteractionCardSpec`
  - `from 'zod'`
- **`npm run storybook`:** the sidebar shows only Introduction, Contract, Foundations, Organisms, Molecules and Atoms. Review the changed components with `/ui-review`.

## Implementation notes

Decisions taken while implementing that refine the plan above. Notes 1–11 were approved at the Phase 5 review.

1. **Atoms have a styled `<Name>Base` beside the contract component.** Molecules need DOM-level control of atoms (a `Kbd` inside a `Button`, `ref`, `onKeyDown`), which JSON props can't carry. So each composed atom keeps its styled primitive as `ButtonBase`, `InputBase`, `KbdBase` and so on, in `<Name>Base.tsx`. The plain name (`Button`) is left for the JSON contract component, added in Phase 6. Base primitives are used for composition only: they are not rendered from JSON and not in the metadata.
2. **Layout parts have no JSON contract: ChoiceOptionsList, Popover, Command, SidePanel.** Their rows or content are React nodes (an expanding panel, a trigger), not JSON. A JSON version of ChoiceOptionsList would duplicate SingleSelect. They are composed in code; the organism that uses them turns their events into its one `onChange`.
3. **`render` is a component**, `render: function SingleSelectView({ props, ctx }) { … }`, so hooks are lint-clean.
4. **Props are strict** (`additionalProperties: false`): an unknown prop is an `onError`, not silently ignored.
5. **Nested errors** carry the **outermost** `fieldName` (the key zoolander stores) and `componentChain` from outermost to innermost.
6. **Validation is interpreted (`Value.Check`), not `TypeCompiler`.** The compiler uses `new Function`, which a host Content Security Policy can block inside a federated remote.
7. **No event on mount.** zoolander already has the initial `value` and `required` from the JSON.
8. **SingleSelect `value` is a string:** the chosen option's `value`, or the typed text for "Other". Options select rather than answer: rows are a radio group with a tick, one tab stop, arrow keys, and 1–9 shortcuts scoped to the component.
9. **ConnectionForm value has no `{ method: 'upload' }`.** The upload choice was removed with the portal/upload chooser, so nothing could produce it.
10. **`src/contract/legacy/`** held the old `validateChatProps` path while components migrated. It was deleted in Phase 8.
11. **Tooling fixes:** `npm run build` now runs `vite build` before `build:types` (it used to delete the declarations); the Module Federation plugin's own type generation is off (it could not find `tsc` and always failed); `@storybook/addon-a11y` is added so story tests fail on accessibility violations.
12. **ChatCardSurface is a layout part** like ChoiceOptionsList: zoolander wraps a card in it, so it takes children and has no JSON contract. It is exported from the package; the other parts are not.
13. **Values chosen in Phases 6–8:**
    - DateField and DateRangeFields use `""` for a date not yet chosen. DateRangeFields reports a half-filled or reversed range in `issues` and shows the order error inline.
    - DateRange's value is `{ start, end, option? }`; `option` is the preset's `value` and is absent for a custom range. Opening the custom row makes it the answer. The "Other" text row is dropped: a custom range covers it. _Revised in 0.3.0 (note 18): the Figma design has the "Other" row, so `allowOther` is back and the value gains `other?`._
    - MultiSelect's value is `{ selected, other? }`. "Other" text sits beside the ticked options instead of clearing them. Picking a group replaces the selection with the group's members and returns to the list.
    - FileUpload's value is `{ name, size, type, file? }[]`; `file` is the browser `File` and is absent in an initial value from JSON. `accept` and `maxSize` are checked for dropped files too.
    - EmailDraft's value is `{ recipient, subject, message }`. When `required`, each missing part is its own issue. _Replaced in 0.3.0 (note 18)._
    - ConnectionForm's value has no `upload` method (note 9); a new credential with an empty username or password is `valid: false`.
14. **Combobox chips** sit beside the trigger in one box instead of inside the trigger button, so the remove buttons are not nested in another button.
15. **Prop renames beyond the naming table:** `emptyText` → `emptyMessage`; ConnectionForm's new-credentials row text is `newLabel`; DateRange's is `customLabel`; FileUpload's drop text is `dropLabel`.
16. **Public API** (`src/components/index.ts`): the contract components, ChatCardSurface, and their `Props`/`Value` types. Bases, parts and schema constants stay internal; the schemas are reachable as statics (`SingleSelect.propsSchema`).
17. **Checks added in Phase 9:** `scripts/llm-metadata.test.ts` generates the metadata and fails on drift; `scripts/conventions.test.ts` checks the folder layout, `defineComponent`, the tier rule (from imports), banned prop names and leftover legacy callbacks.
18. **Figma alignment (0.3.0).** The visual source is the Figma file "Generative UI · Component library" (`RWwPnhVDfE9scXJVjbida0`, page `27:27`); each story links its node in `parameters.design`.
    - **Skipped families** are zoolander's chrome: Messages, Prompt composer, Conversation controls, Activity & recovery, History & receipts. Action buttons drawn inside the designs (Submit, Sign in, Verify, Save draft, Send email, …) are zoolander's card footer; components still never submit.
    - **Where the file disagrees with itself**, the variable-bound value wins over a raw hex on the node (e.g. `#717182`/`#0a0a0a` from the web build versus `neutral-500`/`neutral-900`), and the most common value wins between states (12/20 descriptions, 14px "Cc/Bcc"). They should be settled in the design file.
    - **Contrast:** `neutral-500` text on `neutral-100` is 4.39:1, so `--color-subtle-foreground` (`#667085`, 4.52:1) is used for inactive tabs and number badges.
    - **FieldFrame** gains `leading` and `end` slots for the question header (a provider or mail tile, a close button) and a `row` variant: a 64px label column beside the control, for the To and Subject lines.
    - **`OptionSchema.meta`:** short muted text at the end of a list row (the recipient checklist).
    - **DateRange `allowOther`** is back (revises note 13).
    - **ConnectionForm** shows the sign-in panel as its own view with a provider header (`providerName`, `providerLogoUrl` from the host); "Credential name" is required once Save is ticked.
    - **EmailDraft** is an organism with a breaking value change: `{ to, cc, bcc, subject, message, attachments, improve?, overrides? }`, where `message` is HTML. Plain text from JSON is accepted and sent back as HTML. It depends on **Tiptap** (`@tiptap/*` 3.35, bundled, about 144 kB gzip); Tiptap's schema drops markup outside paragraphs, breaks, bold, italic, underline, lists and links, so the value needs no separate sanitiser.
    - **The Improve loop** keeps "value is initial only": the component emits `improve`, the host answers with an `x-host` `revision { id, … }`, and a new `id` replaces the draft as one undoable step.
    - **Spreadsheet** (Figma "Spreadsheet editor / Imported data" and "/ Report") takes its reading from zoolander's `SpreadsheetRenderer`: SheetJS loaded on first use, a 500-row and 50-column cap with a notice, the CSV delimiter from the header line, a frozen first row and fixed-height row virtualisation. Editing follows the Valyx design app's worksheet editor (`TdsStatementEditor`): type over a cell, Enter or F2 to edit, Esc to cancel, paste a copied range, Delete to clear, and the value bar. A file cut at the cap stays read-only, so an edit never sends a partial workbook. Inactive tabs, column letters and row numbers use `neutral-600`, because the Figma grey on the `#ececf0` bar is about 4.1:1.
    - **SheetJS is `xlsx@0.18.5` from npm**, the version zoolander uses: SheetJS publishes the fixed releases only on its own CDN, and npm here refuses remote tarballs. 0.18.5 has two advisories for crafted files: prototype pollution (CVE-2023-30533) and a regular-expression DoS (CVE-2024-22363). Revisit if the CDN build or a vendored tarball becomes acceptable. This reverses the Phase 1 removal of `xlsx`.
19. **Ledger reconciliation and the design app's chats (0.3.0).** Figma families 14 "Chat card header" and 15 "Ledger reconciliation" were added for the cases found in the Valyx design app's `/home` chats.
    - **ChatCardHeader** follows family 14: a 14/20 medium title, a 13/18 description, 16px padding (12 below) and a bottom divider. Its Base takes an `end` slot for a header action.
    - **SingleSelect** gains `appearance: 'radio'` (option cards with a radio, Figma "Reconciliation options"), option `details` (a bullet list under the options for the chosen one, e.g. the categories of "Standard list") and `allowSearch` with `searchPlaceholder` for long lists (Figma "Single-select list / Searchable"). `options` now allows 50; number keys cover the first nine and switch off while searching.
    - **New:** SummaryCards, BalanceBreakdown, ReconciliationSummary, MatchingRules, ListEditor, StepList and EmailMessage. **RecipientInput `roles`** (and EmailDraft `recipientRoles`) let a recipient be a role key such as `primary-billing`, which the host resolves; a value item is an email or a key with no "@" or spaces. **Input `inputType: 'time'`** sends `HH:mm`.
    - **Opening a reading is not an answer change.** SummaryCards, BalanceBreakdown and ReconciliationSummary still send their value when `readOnly`, because the button or count only asks the host to show rows.
    - **Out of scope** (decided with the design review): changing table rows (a per-row "Treat as" menu) and new table selection behaviour; DataTable stays as it is, so the "Balance differences" table keeps DataTable's 40px rows rather than Figma's 36px. The Back/Next step pager and every footer button (Confirm, Continue, Run reconciliation, Replace files, Re-check coverage, Review ledgers) are zoolander's card chrome. MatchingRules' "Add rule" is in the component because it changes the value; the host recomputes `coverage` after each change instead of a "Re-check coverage" button.
20. **Host layout hint (0.3.x).** The agent's card JSON has no layout, so zoolander lays fields out itself. `ComponentMeta.width` (`'compact' | 'full'`, default full) is a static the host reads: consecutive compact fields share a responsive row (CSS `auto-fit` on the card's own width). It is not in the LLM metadata. Compact: Input, Select, DateField, Combobox, SelectCombobox, Checkbox and FileUpload.
21. **Uploads in the component (0.3.x, decided with the product owner on 2026-12-11).** An exception to "no orchestration in znode": with the `upload` prop (written by the model and limited to a plain API path), FileUpload and FileDropTarget upload each picked file themselves and emit `{ name, size, type, id }`, so the card stores document ids and never handles files. They still never submit. See component-contract.md, "File uploads".
22. **FileAttachment opens spreadsheets (0.3.x, decided with the product owner on 2026-12-16).** Clicking an .xlsx, .xls or .csv attachment that has a host `downloadUrl` opens a SidePanel, a modal panel sliding in from the right with the file name and a close button, showing the file in a read-only Spreadsheet with its download. Any other file, or one without `downloadUrl`, keeps the plain download. An atom can't compose Spreadsheet, so FileAttachment moved up to the organisms and its styled tile stayed an atom as **FileTile** (not LLM-facing), whose Base FileUpload and EmailDraft compose. SidePanel is a layout part like Popover: its content is React nodes, and it adds `@radix-ui/react-dialog` for focus, Esc and dismissal. The props and the LLM-facing name are unchanged. `downloadUrl` takes any kind of link (a path, http(s), `blob:`, `data:`), but one that would run a script (`javascript:`, `vbscript:`) or isn't a URL is invalid props, through `defineComponent`'s new `validateProps` (FileTile checks it the same way); an empty `downloadUrl` still means no download. When the file can't be read, the panel says why (401, 403, 404, 413, 5xx, a web page served instead of the file, a type it can't show), keeps the download and offers **Try again**; this is shown, not sent to `onError`, because the props were fine. znode ships the panel's motion tokens (the Valyx design app's values) in its `components` layer, since zoolander doesn't define them; a host that does keeps its own.
23. **FileAttachment `src` (1.0.3, agreed with the backend on 2026-12-16).** `downloadUrl` (host-only, so never in the LLM metadata) became `src`, which the model and the backend set: always a path on pistachio's file route, `/aiWorkflow/documents/file?documentRef=<reference, URL-encoded>`, and nothing else (pattern `^/aiWorkflow/documents/file\?documentRef=\S+$`). The reference is an uploaded file's id or the storage key of a file a run made; a key has slashes, so it is URL-encoded. The pattern is the safety check: the model can write cards, so no other host, route or script link can reach the user. The host adds the API origin as `baseUrl` (host-only, an http(s) origin, as in FileUpload's `upload.baseUrl`); the file is fetched with the sign-in cookie, and the download link is the same URL. The route answers 400 for a reference that isn't the company's ("This file isn’t available.") and 429 past 120 requests a minute ("Too many requests. Try again in a minute."). Spreadsheet reads files of up to 15 MB, the upload limit: SheetJS reads a whole file on the main thread, and a 15 MB file takes about half a second (an HTML table saved as .xls needs about 1 GB of memory at that size). A larger file shows "too large to show" with its download, without being downloaded when the response gives its size.
24. **File restyle and SingleSelect "Other" (decided with the product owner on 2026-12-23).**
    - **FileUpload** keeps its drop area after a file is picked, with the files as chips under it, in single mode too (a new file replaces the old one). While a file uploads the drop area is faded and takes nothing, and "Reading the file…" shows. This replaces the "Validated" row with its Replace button; `replaceLabel` is now the drop area's text once a single file is chosen.
    - **FileTile** is 320px wide (Figma "FileRow") and its `row` appearance is gone. A long name is cut before its extension, with the full name in a tooltip on hover or keyboard focus. This adds `@radix-ui/react-tooltip` back, used only inside FileTile.
    - **SingleSelect `allowOther`** is one more radio option. Its field shows only once it is picked, and `otherInputType` chooses it: text, textarea, number, email, date or time. The value stays a string. Each description sits under its option's title, and options that are not chosen have no arrow, in the list and the cards.
    - **Date fields** (DateField, DateRangeFields, DateRange's custom range, SingleSelect's date field) share one control, `DateFieldBase`: a text input that takes DD/MM/YYYY and an icon button that opens a calendar in the Valyx theme. This replaces the browser's date input and adds `react-day-picker` (the library behind shadcn's calendar) back. Values stay YYYY-MM-DD. Text that is not a date sends "" with `valid: false`, through `ctx.emit`'s new `entryIssues`.
    - **New: BulletList** (atom, display, LLM-facing): a titled list of points, `appearance: 'bullet' | 'numbered'`. Agents were using ActivityDetails for plain points because nothing else fitted; its guidance now sends those here.
    - **Sizes are tokens** in `src/styles/theme.css`: labels 14px medium (`text-label`), descriptions 13px (`text-description`), one-line inputs 32px high (`h-control`). Change them there, not in components.
    - **Choices start empty.** Fields with choices use `choiceFieldProps`, whose `value` description tells the model not to preselect (`scripts/no-preselect.test.ts`).
    - **Button** takes only `primary` and `secondary` from JSON; `ghost`, `destructive` and `link` are now invalid props.
25. **One docked side panel (decided with the product owner on 2026-12-23).** SidePanel is no longer a modal drawer over the window (this replaces that part of note 22). It sits beside the chat and takes half of its parent, with no overlay and no slide, and the chat stays usable. It takes any component as content, so new uses need no new panel. One is open per parent. The host names the parent with `SidePanelContainer`; zoolander passes its conversation frame. SidePanel and SidePanelContainer are therefore exported, and `@radix-ui/react-dialog` is no longer a direct dependency.
26. **The side panel is resizable (decided with the product owner on 2026-12-23).** It opens at half (note 25); dragging its inner edge changes its width and the chat takes the rest, live. The panel keeps at least 320px and the chat 360px. The edge is a focusable separator: arrow keys move it 5% at a time, Home and End go to the limits, double-click goes back to half. The width is kept for the next panel until the page is reloaded. On a small screen the panel still covers the parent and has no edge. A sheet in the panel has as many rows as fit when it opens, and its columns follow the width.
27. **Univer draws the Spreadsheet's grid (decided with the product owner on 2026-12-23).** The product needs sorting, filtering and the selected rows back. Free Univer (Apache-2.0: `@univerjs/presets` and its core, sort and filter presets, all pinned at 1.7.0) has the first two; row selection is ours, on its row headers.
    - **SheetJS stays**: it reads and writes the files. Univer's import and export are in its paid packages, which must not be added (`@univerjs-pro/*`).
    - `univerGrid.ts` is the only file that knows Univer. It loads on first use (about 2 MB gzip), so other cards pay only for its CSS (about 29 kB gzip, in znode's one stylesheet). `vite-plugins-univer.ts` keeps Univer's global CSS off the host page and minifies its chunk.
    - **Sorting and filtering are a way to look at the sheet** (`allowSortAndFilter`, on by default, off while editing): they send nothing, and rows keep the file's numbers and order in the value. Amounts sort by size and dates by time (`sortKeys.ts`), while cells show the file's text.
    - **`allowSelectRows`** puts tick boxes beside the row numbers. Each sheet of the value gains `selectedRows: [{ row, cells }]`, `row` being the number in the file. A row that a filter hides is unticked, so what is sent is what can be seen. With `required`, at least one row must be ticked.
    - Only the preview is sorted and filtered: the first 500 rows and 50 columns.
    - The grid is a canvas, so screen readers hear the selected cell from the value bar's output, not from table cells. This replaces the hand-written virtual grid of note 18.
28. **Files in tables (2026-12-28, asked for by the product owner).** A table cell takes `href`, a link to a file, and `isPreviewable`.
    - `href` follows the same rule as FileAttachment's `src` (note 23): only Valyx's file route, with the host's `baseUrl` (host-only) in front. The pattern is `FILE_SRC_PATTERN` in `src/lib/links.ts`.
    - Clicking the cell downloads the file. With `isPreviewable: true` an .xlsx, .xls or .csv file opens in the side panel instead, as in FileAttachment. The type comes from the extension of the cell's text, else of the reference; when neither has one, `isPreviewable` is trusted and the response tells the type.
    - It works in every table that takes these rows: DataTable, ResultsTable, EvidencePanel and ReconciliationSummary. Each has a top-level `baseUrl` for the host to set.
    - A molecule can't compose Spreadsheet, so **DataTable moved up to the organisms** and its table stayed a molecule as the layout part **DataTableBase**, whose parents need its header slot, selection and callbacks. `SpreadsheetPanel`, in the Spreadsheet folder, is the one way to show a file in the side panel.
    - A side panel opened from inside a side panel covers it, and closing it goes back (this refines "one is open per parent" in note 25).
