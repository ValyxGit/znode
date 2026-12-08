# Chat UI protocol (@valyx/znode)

**Integration guide (backend + LLM):** **[`docs/chat-interactive-ui.md`](./chat-interactive-ui.md)** — master card, session shape, prompt files, user events.

## Interaction model

**[`docs/chat-interaction-catalog.md`](./chat-interaction-catalog.md)** — layering, interaction families, Storybook map.

**[`schemas/chat-llm-metadata.json`](../schemas/chat-llm-metadata.json)** — patterns, blocks, atoms for prompts.

## Registries

| File                                                                                        | Audience                              |
| ------------------------------------------------------------------------------------------- | ------------------------------------- |
| [`schemas/chat-llm-metadata.json`](../schemas/chat-llm-metadata.json)                       | LLM — generated from metadata below   |
| [`schemas/chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json)                   | Host — all atom props (`llmProvides`) |
| [`schemas/chat-blocks-metadata.json`](../schemas/chat-blocks-metadata.json)                 | Host — blocks, patterns, card fields  |
| [`schemas/chat-interaction-card.schema.json`](../schemas/chat-interaction-card.schema.json) | `InteractionCardSpec` JSON Schema     |

**Samples:** [`schemas/samples/`](../schemas/samples/)

Regenerate atom catalogs: `npm run chat-ui-registry`

## Responsibility split

| Concern                                                                | Owner                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------- |
| Transcript (`AgentUserMessage`, `AgentAssistantText`, working shimmer) | Host app                                          |
| Shell (conversation layout, workspace split, rail, header)             | Host app (zoolander)                              |
| **In-thread interaction**                                              | **`ChatInteractionCard`** (`InteractionCardSpec`) |

Znode Storybook documents **Organisms** (blocks), **Molecules** (mechanics), and **Atoms** — not full threads or the host master card.

## Primary interactive export

```ts
// Master card: zoolander — blocks: znode/ChatUI
const { TabbedMultiSelect } = await import('znode/ChatUI');
```

## Callback prop taxonomy (host + LLM `outputs`)

Name props by **user intent**. `outputs` / `outputEvents` on each block must use the **exact React prop name** on that component.

| Intent                                                                  | Prop               | Use in card `outputs`?                     |
| ----------------------------------------------------------------------- | ------------------ | ------------------------------------------ |
| Final block answer (inline or after card submit + `registerCommit`)     | `onAnswer`         | Yes                                        |
| In-progress journal (`submitVariant: masterCard`, `disabledUntilDirty`) | `onDirtyChange`    | Yes                                        |
| Free-text “other” path                                                  | `onOther`          | Yes                                        |
| Controlled draft / field patch (not terminal)                           | `onChange`         | Yes when the block exposes it              |
| Multi-id selection (controlled lists)                                   | `onSelectedChange` | Yes (atoms)                                |
| Search query (controlled)                                               | `onSearchChange`   | Host-hydrated; rarely in LLM specs         |
| Staging before confirm (e.g. file pick)                                 | `onSelectFiles`    | Yes when distinct from `onAnswer`          |
| Alternate terminal path (e.g. upload instead of connect)                | `onUpload`         | Yes when distinct from `onAnswer`          |
| Host-only commit hook for master card                                   | `registerCommit`   | **No** — injected by `ChatInteractionCard` |
| Invalid props at render (TypeBox / `validateChatProps`)               | `onComponentError` | **No** — journaled via diagnostics context in zoolander ([integration guide](./zoolander-master-card-integration.md)) |

Primitive controls keep Radix names (`onCheckedChange`, `onOpenChange`, …) in atoms; do not list them on card blocks unless the atom is emitted directly.

Legacy names removed: `onChoose`, `onConfirm`, `onSend` → use `onAnswer` on organisms.

Pass [`InteractionCardSpec`](../schemas/chat-interaction-card.schema.json) (canonical sample: [`agent-interaction-card-customer-scope.json`](../schemas/samples/agent-interaction-card-customer-scope.json)).

The card:

1. Resolves nested `component` names from the block/atom registry.
2. Records user-driven outputs in a **change journal** — one entry per wired callback prop (`outputs` / `outputEvents` list names like `onAnswer`, `onDirtyChange`; journal stores `{ blockId, event, payload }` where `event` is that prop name).
3. Runs block **commit** handlers on card submit, then calls **`onSubmit`** with `{ cardId, turnId?, changes[] }`.

React callbacks are never embedded in JSON; the host wires `onSubmit` / `onChange`.

### Customer scope in a card

- `TabbedMultiSelect.props.submitVariant`: **`masterCard`** (single card-level submit; journal uses **`onDirtyChange`** while editing, **`onAnswer`** on submit).
- Do not nest legacy steppers, tool status rows, or file receipts as card blocks.

## Session payload (host + card)

[`agent-session-tds-scope.json`](../schemas/samples/agent-session-tds-scope.json) shows:

- `turn.transcript.blocks` — host-rendered messages (optional struct for documentation).
- `turn.interactionCard` — same shape as `InteractionCardSpec` for `<ChatInteractionCard spec={...} />`.

## Atoms-only fallback

Low-level composition: [`agent-session-atoms-example.json`](../schemas/samples/agent-session-atoms-example.json) + [`chat-llm-metadata.json`](../schemas/chat-llm-metadata.json) (`atoms` + `atomsFallbackProtocol`). Prefer `InteractionCardSpec` + `blocks` for product flows.

## User events

Per-change (journal):

```json
{
  "blockId": "q1",
  "event": "onDirtyChange",
  "payload": { "selectedIds": ["apex"], "all": false, "mode": "customers" }
}
```

On submit (`answer` example): [`agent-user-event-answer.json`](../schemas/samples/agent-user-event-answer.json)  
Change sample: [`agent-user-event-change.json`](../schemas/samples/agent-user-event-change.json)  
Component props error: [`agent-user-event-component-error.json`](../schemas/samples/agent-user-event-component-error.json)
