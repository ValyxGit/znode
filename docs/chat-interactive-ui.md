# Interactive chat UI — integration guide

Integration guide for Valyx in-thread interaction: attach **`chat-llm-metadata.json`** to agent prompts (backend) and use this doc for host wiring and znode development.

**Core idea:** the assistant emits one **`InteractionCardSpec`** per question on `turn.interactionCard`. The host renders **`ChatInteractionCard`** (zoolander). Transcript, layout, and workspace chrome stay on the host.

| Audience                    | Section                                                   |
| --------------------------- | --------------------------------------------------------- |
| Backend / agent engineers   | [§1 Backend](#1-backend--agent-integration)               |
| LLM system prompt authoring | [§2 LLM](#2-llm-system-prompt)                            |
| Frontend — znode package    | [§3 Frontend — znode](#3-frontend--znode-package)         |
| Frontend — host (zoolander) | [§4 Frontend — host app](#4-frontend--host-app-zoolander) |

Storybook tiers: [STORYBOOK.md](./STORYBOOK.md).

---

## 0. Overview

```mermaid
flowchart LR
  subgraph host [Host app]
    T[Transcript blocks]
    L[Layout / rail / composer]
    H[Hydration: customers, files, drafts]
  end
  subgraph zoolander [zoolander host]
    M[ChatInteractionCard]
  end
  subgraph znode [znode / ChatUI]
    B[Registry blocks + atoms]
  end
  LLM[LLM output] -->|InteractionCardSpec| M
  H --> M
  M -->|import block components| B
  M -->|onChange journal| host
  M -->|onSubmit| host
  T --> host
```

| Layer              | Who emits it                    | Examples                                                |
| ------------------ | ------------------------------- | ------------------------------------------------------- |
| Transcript         | Host                            | `AgentUserMessage`, `AgentAssistantText`                |
| Layout             | Host (zoolander)                | Conversation / workspace shells                         |
| **Master card**    | **LLM spec → host mounts card** | `ChatInteractionCard` + `InteractionCardSpec`           |
| Blocks inside card | **LLM**                         | `TabbedMultiSelect`, `ChoiceList`, `DateRangePicker`, … |
| Atoms              | LLM when no block fits          | `Button`, `DateField`, …                                |
| Molecules          | **Never** in JSON               | `ChoiceOptionsList`, internal React                     |

---

## 1. Backend — agent integration

### 1.1 What to put in context

| Priority     | File                                                                                        | Use                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Required** | [`schemas/chat-llm-metadata.json`](../schemas/chat-llm-metadata.json)                       | Follow `documentStructure` (preface → layering → decisionOrder → patterns → blocks/atoms) |
| Recommended  | This doc                                                                                    | Session shape, hydration, events                                                          |
| Optional     | [`schemas/chat-interaction-card.schema.json`](../schemas/chat-interaction-card.schema.json) | Validate model output                                                                     |
| Optional     | [`schemas/samples/`](../schemas/samples/)                                                   | Few-shot examples                                                                         |

**Host registries:** [`chat-blocks-metadata.json`](../schemas/chat-blocks-metadata.json), [`chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json).

After editing `scripts/chat-blocks-registry.mjs` or atom definitions in `scripts/build-chat-ui-registry.mjs`:

```bash
npm run chat-ui-registry
```

### 1.2 Session envelope

Full example: [`schemas/samples/agent-session-tds-scope.json`](../schemas/samples/agent-session-tds-scope.json).

```json
{
  "type": "agent.session",
  "turn": {
    "turnId": "turn-3",
    "interactionCard": {
      "cardId": "scope-q3",
      "turnId": "turn-3",
      "header": { "title": "Reconciliation customers" },
      "children": [],
      "submit": { "blockId": "submit-1", "label": "Continue", "variant": "primary" }
    }
  }
}
```

### 1.3 Host hydration

| Block               | Host typically provides                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| `TabbedMultiSelect` | Callbacks, optional `registerCommit`; may merge live `items` / `groups` by `blockId` |
| `FileSourcePicker`  | File pick handlers, upload progress                                                  |
| `StructuredForm`    | `draft`, `recipients`, `onChange`                                                    |
| `ConnectionForm`    | `savedAccounts`, connect / upload handlers                                           |

See `hostProps` in block/atom metadata. The model must not invent secrets or callback props.

### 1.4 User events back to the model

Journal while editing:

```json
{
  "blockId": "q1",
  "event": "onDirtyChange",
  "payload": { "selectedIds": ["apex"], "all": false, "mode": "customers" }
}
```

On card submit:

```json
{
  "cardId": "scope-q3",
  "turnId": "turn-3",
  "changes": [{ "blockId": "q1", "event": "onAnswer", "payload": { … } }]
}
```

Each block lists the React callback props to journal in `children[].outputs` (same names as in `chat-blocks-metadata.json#blocks[].outputs[].callback`). The host wraps those props — no per-component alias map.

Samples: [`agent-user-event-change.json`](../schemas/samples/agent-user-event-change.json), [`agent-user-event-answer.json`](../schemas/samples/agent-user-event-answer.json).

### 1.5 Validation pipeline (suggested)

1. Parse assistant JSON; extract `interactionCard`.
2. Validate against `chat-interaction-card.schema.json`.
3. Cross-check each `children[].component` against `chat-llm-metadata.json` `blocks` (or `atoms` for fallback).
4. Merge host hydration; mount `ChatInteractionCard`.
5. Forward `onChange` / `onSubmit` into the next model turn.

---

## 2. LLM system prompt

_Copy or adapt into the system prompt; keep `chat-llm-metadata.json` as structured context._

### 2.1 Checklist

1. Prefer **`turn.interactionCard`** over atom soup in `turn.blocks`.
2. Read `documentStructure` in metadata — do not skip `decisionOrder` and `dateEmissionGuide`.
3. Pick a **pattern**, then a **block** from `blocks[]`.
4. Set **`spec.header`** for title — not nested header blocks.
5. **`TabbedMultiSelect`** in master cards: `submitVariant: "masterCard"`.
6. Only keys in each component **`propsSchema.properties`**; respect **`required`**.
7. Never emit molecule names or callbacks.

### 2.2 InteractionCardSpec (summary)

| Field      | Required    | Notes                                            |
| ---------- | ----------- | ------------------------------------------------ |
| `cardId`   | yes         | Stable id                                        |
| `header`   | no          | `{ title, description? }`                        |
| `children` | yes         | Block specs with `blockId`, `component`, `props` |
| `submit`   | recommended | Master card primary action                       |

### 2.3 Block registry (short)

| `component` (canonical) | Pattern          | Legacy aliases (host resolves)         |
| ----------------------- | ---------------- | -------------------------------------- |
| `TabbedMultiSelect`     | multiSelectScope | `CustomerScopeBlock`, …                |
| `ChoiceList`            | singleSelectList | `ChoiceBlock`, `SingleSelectListBlock` |
| `DateRangePicker`       | dateRange        | —                                      |
| `FileSourcePicker`      | fileAndSource    | `FileUploadBlock`                      |
| `ConnectionForm`        | fileAndSource    | `PortalConnectBlock`                   |
| `StructuredForm`        | structuredEdit   | `EmailDraftBlock`                      |
| `QuestionFrame`         | wrapper          | —                                      |

Few-shot: [`agent-interaction-card-customer-scope.json`](../schemas/samples/agent-interaction-card-customer-scope.json), [`agent-interaction-card-period-choice.json`](../schemas/samples/agent-interaction-card-period-choice.json).

---

## 3. Frontend — znode package

### 3.1 Source layout

| Tier      | Path                             | Storybook                         |
| --------- | -------------------------------- | --------------------------------- |
| Atoms     | `src/chat-session/atoms/<Name>/` | `Chat session/Atoms/*`            |
| Molecules | `src/chat-session/molecules/`    | `molecules/stories/*` (mechanics) |
| Blocks    | `src/chat-session/organisms/`    | `Chat session/Organisms/*`        |

`src/primitives/` — re-exports and package shell (`Calendar`, `DataGrid`, …) for MF consumers; not Chat session Storybook tiers.

### 3.2 Adding a component

1. Implement React in the right tier (molecule = internal; block = export from `organisms/blocks`).
2. Register in `scripts/chat-blocks-registry.mjs` and/or `scripts/build-chat-ui-registry.mjs` + enrichments.
3. Run `npm run chat-ui-registry`.
4. Add Storybook under the matching tier (`/write-stories`).

### 3.3 Module Federation

```ts
const { TabbedMultiSelect, DateField } = await import('znode/ChatUI');
```

Types: `@valyx/znode` / `@valyx/znode/ChatUI`. **`ChatInteractionCard` is not in this repo.**

---

## 4. Frontend — host app (zoolander)

**Canonical FE guide:** **[zoolander-master-card-integration.md](./zoolander-master-card-integration.md)** — `ChatInteractionCard`, hydration, `recordBlockEvent` journal, `ChatBlockDiagnosticsProvider`, submit, and props errors.

```ts
import { ChatInteractionCard } from '@/features/ai-workflow/interaction-card';

<ChatInteractionCard
  spec={turn.interactionCard}
  onChange={(entry) => { /* journal: onDirtyChange, onComponentError, … */ }}
  onSubmit={(result) => { /* agent.userEvent / resume */ }}
/>
```

Blocks load via `import('znode/ChatUI')`. Hydrate `hostProps` in the master card; wire all callbacks in TypeScript — never in LLM JSON.

### 4.1 Alternate shape: server-owned cards (Ledger Recon)

A parallel contract (reference simulator: `stream-and-cards.html`) keeps **one card object on the stream** that the **server** owns:

| Area                 | Server                                                                                   | Browser                                                       |
| -------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Identity & lifecycle | `cardId`, `type`, `revision`, `state` (`active` / `answered` / `expired` / `superseded`) | Renders from the latest card JSON                             |
| User values          | `fields[]` with `fieldId`, `kind`, `value`, upload/search `href`s                        | Draft edits locally; submit sends `values` keyed by `fieldId` |
| Actions              | `actions[]` with `actionId`, `enabled`, `links.actions` POST                             | Every action includes `revision` for stale/expired handling   |
| Display copy         | `props` (titles, columns, labels)                                                        | Presentation only                                             |

Submit body example: `{ "cardId", "actionId", "revision", "values": { "ourLedger": "file_…", "period": "last_quarter" } }`. Stream events: `message` (new card), `message_updated` (revision/state), `turn_started`.

**Not decided yet** whether product chat moves from `InteractionCardSpec` + block registry to this field-centric card. If we converge, answers attach **by `fieldId`** (like `values` on submit) rather than by `blockId` + journal `event`. Until then, znode blocks stay the render target; naming is aligned so callbacks in specs match component props (`onAnswer`, `onDirtyChange`, …).

---

## Related docs

| Doc                                                          | Role                 |
| ------------------------------------------------------------ | -------------------- |
| [chat-interaction-catalog.md](./chat-interaction-catalog.md) | Pattern taxonomy     |
| [chat-ui-protocol.md](./chat-ui-protocol.md)                 | Short protocol index |
| [schemas/README.md](../schemas/README.md)                    | Schema files         |
| [molecules-chat-session.md](./molecules-chat-session.md)     | Folder layout        |
| [zoolander-master-card-integration.md](./zoolander-master-card-integration.md) | zoolander `ChatInteractionCard` |
