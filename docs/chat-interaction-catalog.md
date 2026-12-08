# Chat interaction catalog (for LLMs and hosts)

**How to wire the agent:** [`chat-interactive-ui.md`](./chat-interactive-ui.md) (master card, BE checklist, copy-paste model instructions).

This catalog is the **generic model** for what znode ships: interaction **families**, **layering**, and the component names the assistant may emit.

Host apps (**zoolander**) own **transcript**, **layout**, **workspace chrome**, and the **master card** (`ChatInteractionCard`). **Znode** supplies **blocks** and **atoms** the card resolves at runtime.

**LLM:** [`schemas/chat-llm-metadata.json`](../schemas/chat-llm-metadata.json) (generated)  
**Host metadata:** [`chat-blocks-metadata.json`](../schemas/chat-blocks-metadata.json) (`interaction.patterns`), [`chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json)

---

## Layering (what each layer is for)

| Layer         | LLM should emit?                         | Role                                                                                   |
| ------------- | ---------------------------------------- | -------------------------------------------------------------------------------------- |
| **Organism**  | No (host mounts it)                      | `ChatInteractionCard` runs `InteractionCardSpec`, change journal, card submit.         |
| **Block**     | **Yes — default**                        | Product-complete interaction: one user job per block (scope, period, upload, …).       |
| **Molecule**  | **No** (internal / host TypeScript only) | Reusable mechanics shared by blocks and dashboard parity — not duplicated in JSON.     |
| **Atom**      | **Yes — when needed**                    | Tier-1 controls when no block fits; compose in `turn.blocks` (legacy/atoms-only path). |
| **Primitive** | Via atom names                           | Buttons, inputs, etc. referenced from atom registry.                                   |

**Rule:** Prefer **one block per user question** inside `spec.children`. Do not emit transcript molecules (`AgentUserMessage`, layouts, rails). Do not invent block names — use the block registry or atoms.

**Card chrome:** `spec.header` only (title/description). Never nest header/stepper/receipt blocks in v1.1 cards.

---

## Interaction families (generic taxonomy)

Each family answers: **what is the user deciding?** and **how many values?**

| Pattern ID           | User job                                                                      | Cardinality        | When to use                                                                     | Preferred emission                                                          |
| -------------------- | ----------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `singleSelectList`   | Pick **one** labeled option from a short list (often with keyboard shortcuts) | 1                  | 2–8 options; optional “expand row” (dates, sub-form) or numbered **Other** text | `ChoiceList`, `DateRangePicker`, or `ChoiceOptionsList` inside host-only UI |
| `multiSelectScope`   | Pick **many** entities with search/tabs                                       | 0…n                | Customer scope, “which accounts”, segment groups                                | `TabbedMultiSelect` + `submitVariant: "masterCard"`                         |
| `multiSelectList`    | Pick **many** from a flat list (no product chrome)                            | 0…n                | Building block inside a block; atoms-only flows                                 | `MultiSelectList` / `Checkbox` rows (atoms)                                 |
| `singleSelectSearch` | Pick **one** from a **large** searchable set                                  | 1                  | Hundreds of options, typeahead                                                  | `Select` / `Combobox` atoms (not `ChoiceList`)                              |
| `freeText`           | Type an unconstrained answer                                                  | 1 string           | “Other”, naming, short text                                                     | `Input` / `Textarea` atoms, or `singleSelectList` **text row**              |
| `dateRange`          | Pick a **period** (preset or custom range)                                    | 1 range            | Reporting periods                                                               | `DateRangePicker` (presets + expand + other)                                |
| `fileAndSource`      | Attach files or connect external source                                       | files / connection | Statements, portal import                                                       | `FileSourcePicker`, `ConnectionForm`                                        |
| `structuredEdit`     | Edit a **record** (fields, send)                                              | object             | Email draft, forms                                                              | `StructuredForm`                                                            |
| `confirm`            | Explicit commit / dismiss                                                     | action             | After edits or destructive step                                                 | `spec.submit` + journal; `Button` atom in atoms-only                        |

**Do not confuse:**

- `singleSelectList` ≠ `multiSelectScope` — numbered **one tap = one answer** vs **checkboxes + search + submit**.
- `ChoiceList` ≠ `TabbedMultiSelect` — one-of-few **numbered list** vs **checkbox scope**.
- Blocks ≠ molecules in JSON — molecules (`ChoiceOptionsList`, `ScopedSearchCheckboxList`) are **implementation**; the LLM list is **blocks + atoms**.

---

## Components list (what the assistant may name)

### Tier A — Blocks (`chat-llm-metadata.json` → `blocks`)

| Block               | Pattern(s)                      | Notes                                                                                                             |
| ------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `TabbedMultiSelect` | `multiSelectScope`              | Checkboxes + search; `submitVariant: "masterCard"`. Legacy aliases: `MultiSelectScopeBlock`, `CustomerScopeBlock` |
| `ChoiceList`        | `singleSelectList`              | Numbered list — not a dropdown. Legacy aliases: `SingleSelectListBlock`, `ChoiceBlock`                            |
| `DateRangePicker`   | `dateRange`, `singleSelectList` | Presets + custom range + other text                                                                               |
| `FileSourcePicker`  | `fileAndSource`                 | Host-owned upload state. Alias: `FileUploadBlock`                                                                 |
| `ConnectionForm`    | `fileAndSource`                 | Portal sign-in embedded. Alias: `PortalConnectBlock`                                                              |
| `StructuredForm`    | `structuredEdit`                | Host-owned draft state. Alias: `EmailDraftBlock`                                                                  |
| `QuestionFrame`     | (wrapper)                       | Scroll/focus; child is the real block                                                                             |

### Tier B — Atoms (`chat-llm-metadata.json` → `atoms`)

Use when no block matches: `Button`, `Input`, `Checkbox`, `PillTabs`, `Select`, `Combobox`, `DateField`, … — see atom `whenToUse` in the LLM file.

### Tier C — Molecules (host / Storybook only; **not** in card JSON)

These are **implementation** pieces. The LLM emits **blocks** (or **atoms**), not this long list.

#### Interaction mechanics (inside blocks)

| Molecule                   | Pattern(s)                            | Used by                                                                                           |
| -------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `ChoiceOptionsList`        | `singleSelectList`, `dateRange`       | `ChoiceList`, `DateRangePicker`, `ConnectionForm` credential/source picks                         |
| `ChoiceOptionRow`          | `singleSelectList`                    | rows in `ChoiceOptionsList`                                                                       |
| `ChoiceOptionTextRow`      | `freeText`                            | numbered Other row in lists; customer scope Other                                                 |
| `ScopedSearchCheckboxList` | `multiSelectList`, `multiSelectScope` | `TabbedMultiSelect` items tab                                                                     |
| `MultiSelectList`          | `multiSelectList`                     | primitive inside `ScopedSearchCheckboxList`                                                       |
| `QuestionFrame`            | wrapper                               | scroll/focus around a block in the card                                                           |
| `EmailDraftCard`           | `structuredEdit`                      | `StructuredForm` (internal draft UI)                                                              |
| `ActivityDetails`          | (display)                             | portal/status detail grids in connect flows                                                       |
| Upload / portal UI         | `fileAndSource`                       | still largely in `TurnControls` / `ConnectionCard` — candidate to split into file molecules later |

#### Host transcript & chrome (outside master card JSON)

Not interaction patterns for the card; host renders the thread/layout.

| Molecule                                                   | Role                                           |
| ---------------------------------------------------------- | ---------------------------------------------- |
| `AgentUserMessage`, `AgentAssistantText`, `NeedsAttention` | Transcript lines                               |
| `ChatTitle`, `ChatActions`, `DiscardChangesDialog`         | Session chrome                                 |
| `ChatRailEntry`                                            | Rail                                           |
| `WorkingIndicator`                                         | In-thread working state (host-owned placement) |

---

## Storybook vs JSON

| Surface                                                    | Role                                                 |
| ---------------------------------------------------------- | ---------------------------------------------------- |
| **Pattern stories** under Molecules (`molecules/stories/`) | Human demos aligned to interaction families          |
| **5** patterns in `chat-blocks-metadata.json`              | Canonical family IDs for hosts and models            |
| **7** organisms in `chat-llm-metadata.json` `blocks`       | What the model should usually put in `spec.children` |
| **15+** molecules in source                                | React implementation; not named in card JSON         |

Pick a **pattern** first, emit a **block** (or atom), implement blocks from shared molecules — upload/draft/file rows still need more extraction from legacy turn UI.

---

## Ideal inventory (gaps and direction)

| Gap                                            | Direction                                                                                 |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| No JSON block for generic `singleSelectSearch` | Keep atoms (`Combobox`) or add `SearchableSelectBlock` when a third product flow needs it |
| Product-specific choice templates              | Prefer `ChoiceList` with LLM-authored `options[]` in the spec                             |
| Multi-select without customers/segments        | Atoms compose or future `MultiSelectBlock` with `options[]`                               |
| LLM emits molecules by mistake                 | Schemas + samples only reference blocks/atoms; patterns doc is canonical                  |
| Host state (upload, draft)                     | Documented in block metadata `hostProvides`; stories simulate state                       |

---

## Storybook (humans, not LLM)

Canonical sidebar map: **[STORYBOOK.md](./STORYBOOK.md)**. Summary:

| Tier          | Role                                                        |
| ------------- | ----------------------------------------------------------- |
| **Organisms** | LLM block components + **Registry** index                   |
| **Molecules** | Pattern mechanics (`ChoiceOptionsList`, …) — not JSON names |
| **Atoms**     | LLM-composable controls (`DateField`, `Button`, …)          |

Date periods: **`DateRangePicker`** / **`ChoiceList`** in Organisms; **`DateField`** in Atoms for fallback. See `dateEmissionGuide` in `chat-llm-metadata.json`.

---

## Samples

| Sample                                                                                                        | Pattern                             |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| [`agent-interaction-card-customer-scope.json`](../schemas/samples/agent-interaction-card-customer-scope.json) | `multiSelectScope`                  |
| [`agent-interaction-card-period-choice.json`](../schemas/samples/agent-interaction-card-period-choice.json)   | `singleSelectList` via `ChoiceList` |
| [`agent-session-atoms-example.json`](../schemas/samples/agent-session-atoms-example.json)                     | atoms-only compose                  |

See [chat-ui-protocol.md](./chat-ui-protocol.md) for journal/submit wiring.
