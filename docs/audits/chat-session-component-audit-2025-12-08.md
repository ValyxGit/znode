# Chat session component audit

**Date:** 2025-12-08  
**Scope:** `src/chat-session` (30 exported atoms, 14 molecules, 7 organisms)  
**Mode:** Report-only (no code or schema commits)

## Executive summary

| Gate                                         | Result              | Notes                                                                                                              |
| -------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `bash scripts/verify-generic-ui.sh`          | **Pass**            | Samples, registry callbacks, LLM coverage, schemas, organism `validateChatProps`                                   |
| `npm run typecheck`                          | **Pass**            |                                                                                                                    |
| `npm run lint`                               | **Pass**            | ESLint bans `zod` / `zod/*` ([`eslint.config.js`](../../eslint.config.js)); no Zod imports in repo                 |
| `npm run test`                               | **Pass**            | 27 files, 28 tests                                                                                                 |
| `npm run chat-ui-registry` vs committed JSON | **Pass (semantic)** | `propsSchema` property keys and `required` arrays match HEAD for all atoms, molecules, blocks, and organisms       |
| Prettier on regenerated `schemas/*`          | **Warn**            | `format:check` fails on regenerated files (formatting-only drift ~947 lines if committed without `npm run format`) |
| Storybook story tests (`/test-stories`)      | **N/A**             | `@storybook/addon-vitest` not in Storybook config                                                                  |

**Component counts:** 51 audited · **47 Pass** · **3 Warn** · **1 Fail** (story coverage)

**TypeBox / no-Zod policy:** **Valid.** Runtime and protocol code use `@sinclair/typebox` only; Zod is blocked at lint time and is not a dependency.

---

## Findings by severity

### P0 — None

All automated verifiers pass. LLM `propsSchema` semantics on committed [`schemas/chat-llm-metadata.json`](../../schemas/chat-llm-metadata.json) match the current registry build scripts.

### P1 — Story and type/schema wiring

1. **`ScopedSearchCheckboxList` (atom)** — No Storybook coverage: no colocated `*.stories.tsx` and no import in `molecules/stories/*`. The atom is exported, LLM-documented, and composed inside `TabbedMultiSelect`; still a gap vs [`docs/STORYBOOK.md`](../STORYBOOK.md) (tier-1 atoms should appear under **Atoms**).
2. **`MultiSelectList` (atom)** — Covered only via [`molecules/stories/multi-select-list.stories.tsx`](../../src/chat-session/molecules/stories/multi-select-list.stories.tsx), not colocated under `atoms/MultiSelectList/`. Acceptable for patterns doc, but inconsistent with most atoms.
3. **`MultiSelectList` + `ScopedSearchCheckboxList`** — [`*.schema.ts`](../../src/chat-session/atoms/MultiSelectList/MultiSelectList.schema.ts) files define rich `*LlmPropsSchema`, but [`*.tsx`](../../src/chat-session/atoms/MultiSelectList/MultiSelectList.tsx) uses hand-written TypeScript interfaces instead of `Static<typeof …Schema>`. No `validateChatProps` at runtime for LLM-shaped props (unlike organisms and registry molecules `BlockPrompt` / `DateRangeFields`).

### P2 — Hygiene and optional hardening

1. **Registry regeneration + Prettier** — After `npm run chat-ui-registry`, run `npm run format` (or wire format into the script) so CI `format:check` stays green if schemas are committed.
2. **Atom `validateChatProps`** — Only [`ChatCardHeader`](../../src/chat-session/atoms/ChatCardHeader/ChatCardHeader.tsx) validates among atoms; others rely on host/Storybook. Consider validation for atoms with non-empty `*LlmPropsSchema` (`MultiSelectList`, `ScopedSearchCheckboxList`).
3. **`SelectCombobox` (LLM atom alias)** — Listed in LLM metadata (31 atom entries) but implemented as a variant inside [`Combobox.tsx`](../../src/chat-session/atoms/Combobox/Combobox.tsx); stories exist under Combobox. Documented in enrichments; not a separate folder export.
4. **Duplicate `QuestionFrame` names** — [`molecules/QuestionFrame`](../../src/chat-session/molecules/QuestionFrame) (layout chrome, host-only) vs [`organisms/QuestionFrame`](../../src/chat-session/organisms/QuestionFrame) (LLM block). LLM JSON correctly exposes only the **organism** in `blocks` / `organisms`; molecule stays host-only. Confusing for readers but metadata is correct.
5. **ScopedSearchCheckboxList dual tier** — Same component appears in `chat-llm-metadata.json` under `molecules[]` (registry) and `atoms[]` (with “do not emit in card JSON” guidance). Intentional per registry design; worth keeping descriptions aligned.
6. **Story tests** — Add `@storybook/addon-vitest` if automated story+a11y gates are desired in CI.
7. **Unit test coverage** — No tests for organisms other than `ChoiceList`; many molecules untested (acceptable today but uneven).

---

## Component matrix

Legend: **Schema** = `Name.schema.ts` present · **Story** = colocated / pattern / missing · **VCP** = `validateChatProps` in `Name.tsx` · **LLM** = registry exposure

| Component                | Tier     | Schema | Story                        | VCP | LLM                          | Status   |
| ------------------------ | -------- | ------ | ---------------------------- | --- | ---------------------------- | -------- |
| AlertDialog              | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Button                   | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| ButtonGroup              | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Card                     | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| CardIcon                 | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| ChatCardHeader           | atom     | yes    | colocated                    | yes | atoms                        | Pass     |
| ChatCardSurface          | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Checkbox                 | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Combobox                 | atom     | yes    | colocated (+ SelectCombobox) | —   | atoms + SelectCombobox alias | Pass     |
| DateField                | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Dialog                   | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Disclosure               | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| DropdownMenu             | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| FileDropTarget           | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Input                    | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| InputGroup               | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Kbd                      | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Label                    | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| MultiSelectList          | atom     | yes    | pattern only                 | —   | atoms                        | **Warn** |
| PillTabs                 | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Popover                  | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| RadioGroup               | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| ScopedSearchCheckboxList | atom     | yes    | **missing**                  | —   | atoms + molecules            | **Fail** |
| ScrollArea               | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Select                   | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Separator                | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| ShimmerText              | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Skeleton                 | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Textarea                 | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| Tooltip                  | atom     | yes    | colocated                    | —   | atoms                        | Pass     |
| ActivityDetails          | molecule | yes    | pattern                      | —   | host-only                    | Pass     |
| AssistantText            | molecule | yes    | colocated                    | —   | host-only                    | Pass     |
| BlockPrompt              | molecule | yes    | colocated                    | yes | molecules registry           | Pass     |
| ChatRailEntry            | molecule | yes    | colocated                    | —   | host-only                    | Pass     |
| ChatTitle                | molecule | yes    | colocated                    | —   | host-only                    | Pass     |
| ChoiceOptionRow          | molecule | yes    | pattern                      | —   | molecules registry           | Pass     |
| ChoiceOptionsList        | molecule | yes    | pattern                      | —   | molecules registry           | Pass     |
| ChoiceOptionTextRow      | molecule | yes    | pattern                      | —   | molecules registry           | Pass     |
| DateRangeFields          | molecule | yes    | colocated                    | yes | molecules registry           | Pass     |
| DiscardChangesDialog     | molecule | yes    | colocated                    | —   | host-only                    | Pass     |
| EmailDraftCard           | molecule | yes    | pattern                      | —   | host-only                    | Pass     |
| NeedsAttention           | molecule | yes    | colocated                    | —   | host-only                    | Pass     |
| QuestionFrame            | molecule | yes    | pattern                      | —   | host-only                    | Pass     |
| UserMessage              | molecule | yes    | colocated                    | —   | host-only                    | Pass     |
| ChoiceList               | organism | yes    | colocated                    | yes | blocks                       | Pass     |
| ConnectionForm           | organism | yes    | colocated                    | yes | blocks                       | Pass     |
| DateRangePicker          | organism | yes    | colocated                    | yes | blocks                       | Pass     |
| FileSourcePicker         | organism | yes    | colocated                    | yes | blocks                       | Pass     |
| QuestionFrame            | organism | yes    | colocated                    | yes | blocks                       | Pass     |
| StructuredForm           | organism | yes    | colocated                    | yes | blocks                       | Pass     |
| TabbedMultiSelect        | organism | yes    | colocated                    | yes | blocks                       | Pass     |

**Also documented:** [`organisms/Registry.stories.tsx`](../../src/chat-session/organisms/Registry.stories.tsx) (index of blocks, samples, story ids).

**Exports check:** All 30 names in [`atoms/index.ts`](../../src/chat-session/atoms/index.ts) have matching atom folders. All atom folders export `*PropsSchema` / `*LlmPropsSchema` from `index.ts` (peer pattern). Molecules with `index.ts` export schemas consistently.

---

## LLM metadata appendix

### Organisms (TypeBox ↔ `chat-blocks-llm-schemas.mjs` ↔ committed JSON)

Manual review of `*LlmPropsSchema` in each organism `*.schema.ts` against [`scripts/chat-blocks-llm-schemas.mjs`](../../scripts/chat-blocks-llm-schemas.mjs) and committed `chat-llm-metadata.json` `blocks[]` / `organisms[]`:

| Organism          | TypeBox vs MJS                                                                                                     | JSON vs MJS |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ | ----------- |
| ChoiceList        | Match (`title`, `options`, `other?`)                                                                               | Match       |
| TabbedMultiSelect | Match (9 LLM fields incl. `submitVariant`)                                                                         | Match       |
| DateRangePicker   | Match (`title`, `presets`, `allowCustomRange?`, `customRange?`, `other?`, `showShortcuts?`)                        | Match       |
| FileSourcePicker  | Match (`title`, `slots`, `activeSlotId?`, `accept?`, `replaceMode?`, `uploading?`, `errorMessage?`, `stagedName?`) | Match       |
| ConnectionForm    | Match (`period?`, `embedded?`, `portalSelected?`, `disabled?`, `savedAccounts?`, `preferredCredentialLabel?`)      | Match       |
| StructuredForm    | Match                                                                                                              | Match       |
| QuestionFrame     | Match (`label?`, `className?`)                                                                                     | Match       |

`verify-registry-callbacks.mjs` passes: output callbacks align with `on*` props in TypeBox files.

### Molecules (registry subset)

| Molecule                          | TypeBox `*LlmPropsSchema` | `moleculeLlmPropsSchemas` | Notes                                |
| --------------------------------- | ------------------------- | ------------------------- | ------------------------------------ |
| BlockPrompt                       | `{ title }`               | Match                     | `validateChatProps` in component     |
| DateRangeFields                   | ISO dates + labels        | Match                     | `validateChatProps` in component     |
| ScopedSearchCheckboxList          | 6 fields                  | Match                     | Atom `.tsx` not tied to schema types |
| ChoiceOptionsList / Row / TextRow | Empty `Type.Object({})`   | Empty by design           | Host-composed rows                   |

Host/transcript molecules (`UserMessage`, `EmailDraftCard`, `NeedsAttention`, etc.) are **absent** from `chat-llm-metadata.json` `molecules[]` — correct.

### Atoms (build script ↔ JSON)

- Source of truth for LLM atom props: [`scripts/build-chat-ui-registry.mjs`](../../scripts/build-chat-ui-registry.mjs) + [`scripts/chat-atoms-llm-enrichments.mjs`](../../scripts/chat-atoms-llm-enrichments.mjs).
- **31** LLM atom entries (includes **SelectCombobox** alias alongside **Combobox**).
- Empty `*LlmPropsSchema` on most atoms (with `DomPassthrough` on full props) is **expected**; do not treat as missing LLM docs.
- Atoms with **non-empty** TypeBox `*LlmPropsSchema`: `MultiSelectList`, `ScopedSearchCheckboxList` — property keys align with generated `propsSchema` in JSON.

### Samples

`verify-chat-samples.mjs` (part of `verify-generic-ui.sh`) validates [`schemas/samples/*.json`](../../schemas/samples/) against protocol TypeBox — **Pass**.

---

## Story implementation notes (sample review)

- Organism block stories commonly use **`StoryCardDecorator`** and document master-card vs inline submit (`TabbedMultiSelect`, `ChoiceList`, `ConnectionForm`, etc.).
- Pattern stories under [`molecules/stories/`](../../src/chat-session/molecules/stories/) document when to prefer organisms over hand composition (e.g. multi-select scope → `TabbedMultiSelect`).
- [`Registry.stories.tsx`](../../src/chat-session/organisms/Registry.stories.tsx) links blocks to sample JSON paths and canonical story ids.

---

## Recommended fix batches (not applied)

**Batch 1 — Story coverage (P1)**

- Add `ScopedSearchCheckboxList.stories.tsx` under `atoms/ScopedSearchCheckboxList/` (search + list states).
- Optionally add colocated `MultiSelectList.stories.tsx` and trim duplication in pattern file.

**Batch 2 — Schema/runtime alignment (P1)**

- Refactor `MultiSelectList.tsx` and `ScopedSearchCheckboxList.tsx` to use `Static<typeof *PropsSchema>` (or validate with `*LlmPropsSchema` + `validateChatProps`).

**Batch 3 — Tooling (P2)**

- Run Prettier after `chat-ui-registry` in CI or document in [`schemas/README.md`](../../schemas/README.md).
- Add `scripts/verify-llm-schema-parity.mjs` (TypeBox key extraction via compiler, not regex).
- Optionally add `@storybook/addon-vitest` and enable `/test-stories` in CI.

**Batch 4 — Registry commit hygiene**

- If Batch 3 formatting is applied: `npm run chat-ui-registry && npm run format` and commit `schemas/*` only when intentional.

---

## Appendix: gate command output (abbreviated)

```
verify-generic-ui.sh:
  verify-chat-samples: OK
  verify-registry-callbacks: OK
  verify-llm-registry-coverage: OK
  verify-generic-ui: OK

npm run typecheck: exit 0
npm run lint: exit 0
npm run test: 27 passed, 28 tests

npx storybook skills test-stories:
  Cannot run story tests: main config does not list @storybook/addon-vitest
```

Semantic LLM metadata comparison (committed HEAD vs post-`chat-ui-registry`): **0** `propsSchema` key or `required` diffs across atoms, molecules, blocks, organisms.

---

## Resolution (2025-12-08 implementation)

Implemented audit fix batches 1–4: TypeBox + `validateChatProps` on `MultiSelectList` / `ScopedSearchCheckboxList`, colocated atom stories, `verify-llm-schema-parity.mjs`, Prettier after `chat-ui-registry`, Vitest 4 + `@storybook/addon-vitest` (`npm run test:stories`). P1 story/schema gaps **resolved**; story tests **enabled** (was N/A).
