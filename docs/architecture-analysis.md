# znode architecture analysis

**Date:** 2026-12-09 · **Scope:** `src/`, `docs/`, `schemas/`, `scripts/` (`.agents/` and `.claude/` excluded as obsolete) · **Mode:** read-only analysis

## Purpose of the library

znode supplies the interactive cards a user answers in a chat session. The user replies through these cards, not through a free-text composer. Each assistant turn can carry a card; the user's answer goes back to the agent as structured data.

## Current flow

```
LLM ──InteractionCardSpec──▶ ChatInteractionCard  (zoolander host, NOT in this repo)
                               │ resolves blocks by name, merges host data,
                               │ logs callbacks as {blockId, event, payload},
                               │ submit → {cardId, turnId, changes[]} → agent
                               ▼
                     znode/ChatUI (this repo, Module Federation remote)
                     organisms ("blocks") → molecules → atoms
```

- **Card spec** ([types.ts](../src/chat-session/protocol/types.ts)): `cardId`, `header`, `children[]` (`blockId`, `component`, `props`, `outputs`), `submit`.
- **Validation:** each block runs `validateChatProps` against its TypeBox `*LlmPropsSchema` during render. On failure it reports through `ChatBlockDiagnosticsContext`, then throws.

## Inventory

| Tier                    | Count                         | Contents                                                                                                                                                                                                                                                                          |
| ----------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organisms (blocks)      | 7                             | `ChoiceList`, `TabbedMultiSelect`, `DateRangePicker`, `FileSourcePicker`, `StructuredForm`, `ConnectionForm`, `QuestionFrame`                                                                                                                                                     |
| Molecules               | 14                            | Option-list mechanics (`ChoiceOptionsList`, `ChoiceOptionRow`, `ChoiceOptionTextRow`, `BlockPrompt`, `DateRangeFields`) mixed with conversation chrome (`UserMessage`, `AssistantText`, `ChatRailEntry`, `ChatTitle`, `NeedsAttention`, `DiscardChangesDialog`, `EmailDraftCard`) |
| Atoms                   | 30                            | General design-system kit, plus chat pieces (`ChatCardSurface`, `ChatCardHeader`, `MultiSelectList`, `ScopedSearchCheckboxList`)                                                                                                                                                  |
| `src/primitives/`       | 38                            | Mostly deprecated re-exports of atoms, plus app-shell components unrelated to chat (`data-grid`, `side-panel`, `sheet`, `context-menu`, `json-cell`)                                                                                                                              |
| `schemas/` + `scripts/` | ~5k JSON / ~2.9k script lines | Generated LLM and host metadata, plus scripts that check it matches the code                                                                                                                                                                                                      |

## Issues

### Response contract

1. **No single answer shape.** `onAnswer` takes different arguments in each block:

   | Block                                | `onAnswer` arguments                                  |
   | ------------------------------------ | ----------------------------------------------------- |
   | `ChoiceList`                         | `(value: string)`                                     |
   | `TabbedMultiSelect`                  | `(ids, groupLabel?)`                                  |
   | `DateRangePicker`                    | `(start, end)`                                        |
   | `ConnectionForm`                     | `(credentialLabel?)`                                  |
   | `FileSourcePicker`, `StructuredForm` | `()`, with no payload; the answer lives in host state |

   The host must know each block's internals to read an answer.

2. **Submit models only half built.** Only `TabbedMultiSelect` supports a card-level submit (`masterCard` + `onDirtyChange` + `registerCommit`). `ChoiceList` and `DateRangePicker` answer as soon as an option is clicked; `FileSourcePicker` and `StructuredForm` have their own submit buttons. A card with several blocks and one shared Submit therefore doesn't work.
3. **No states after an answer.** There are no answered, disabled, expired or superseded states, and no read-only summary of the answer for past cards in the thread.

### Structure and duplication

4. **The orchestrator lives in zoolander.** The master card, event log, host data and error boundary are all there, so this repo can't build or test a full card round-trip.
5. **No shared visual shell.** `StructuredForm` draws its own `ChatCardSurface`, `TabbedMultiSelect` draws one only when inline, and the others use only `BlockPrompt`.
6. **Schemas are defined three times:** TypeBox `.schema.ts` files, hand-copied JSON in `scripts/chat-blocks-llm-schemas.mjs`, and generated `schemas/*.json`, with scripts to check they agree. `chat-llm-metadata.json` alone is about 2.5k lines.
7. **The LLM is offered 31 atoms,** including `Dialog`, `DropdownMenu`, `Tooltip` and `ScrollArea`, none of which make sense for it to emit.
8. **Muddled names and tiers:**
   - `QuestionFrame` exists as both a molecule and an organism; the organism only passes through.
   - Organisms import from the deprecated `@/primitives/*` paths.
   - `ScopedSearchCheckboxList` is listed as both an atom and a molecule.

### Domain-specific leakage

9. **Some "generic" blocks are product features:**
   - `ConnectionForm` (467 lines) is a portal login flow. Its LLM schema includes `SavedCredential.password`, so passwords are part of what the model can emit. **This is a security risk.**
   - `StructuredForm` is an email draft (`contactId`, `subject`, `message`).
   - `domain/` (customers, segments) is used only by Storybook fixtures.

### Smaller issues

10. A bad LLM prop throws during render, so one bad field crashes the whole card unless the host adds an error boundary.
11. `DateRangePicker` listens for number keys on the whole document. When focus is on `body`, a number key triggers every mounted picker, including those in older cards.
12. Docs link to `schemas/samples/agent-session-tds-scope.json`, which doesn't exist. Docs say "molecules never in JSON", but the metadata ships a `molecules[]` list.

## Worth keeping

- The block / molecule / atom split and colocated stories.
- TypeBox as the single schema language.
- The diagnostics context, which reports a props error with the chain of components it came from.
- The option-list molecules, including number shortcuts.
- The design tokens and styles.

## Open decisions

1. Should the card orchestrator (spec → blocks → event log → submit) move into znode, or stay in zoolander?
2. Should the contract stay as the current block registry (`blockId` + event log), or move to the server-owned, field-centric card (`fieldId`, `revision`, `state`) described as undecided in [chat-interactive-ui.md §4.1](./chat-interactive-ui.md)? This choice decides the answer contract.
