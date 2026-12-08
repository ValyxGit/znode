# zoolander — master card integration

Frontend guide for **`ChatInteractionCard`** in **zoolander**: render in-thread interaction from LLM `InteractionCardSpec`, wire znode blocks, journal user events, and handle props validation errors.

| Audience | Doc |
| -------- | --- |
| Backend / LLM | [chat-interactive-ui.md](./chat-interactive-ui.md) §1–2 |
| znode components | [chat-interactive-ui.md](./chat-interactive-ui.md) §3, [STORYBOOK.md](./STORYBOOK.md) |
| **This doc (zoolander FE)** | Master card, hydration, journal, errors |

## 1. Purpose and boundaries

- **zoolander** owns the **master card**: mounting blocks, hydrating host state, recording the change journal, card submit, and final error/response UI.
- **znode** (`@valyx/znode` / `znode/ChatUI`) supplies **components only** plus a thin protocol (`InteractionCardSpec`, `validateChatProps`, diagnostics context types).
- Transcript, workspace layout, and composer chrome stay outside the master card.

All user intent (`onDirtyChange`, `onAnswer`, `onClick`, atom outputs, …) and **props validation failures** (`onComponentError`) must **bubble up to the master card** through one journaling path—not ad-hoc handlers in feature code.

## 2. Dependencies

| Need | Source |
| ---- | ------ |
| Block components | Module Federation `import('znode/ChatUI')` |
| Protocol types | `@valyx/znode/chat-session/protocol` (or documented export path) — `InteractionCardSpec`, `BlockChange`, `InteractionSubmission`, `ComponentErrorPayload` |
| Diagnostics context | `ChatBlockDiagnosticsContext`, `ChatPropsValidationError`, `useChatBlockDiagnostics` (from znode; **no** `ChatBlockDiagnosticsProvider` in znode) |
| LLM registries | `schemas/chat-llm-metadata.json` (prompts) |
| Host hydration | `schemas/chat-blocks-metadata.json`, `schemas/chat-atoms-metadata.json` |
| Card validation | `schemas/chat-interaction-card.schema.json` |

## 3. Data flow

```mermaid
flowchart TB
  subgraph turn [Agent turn]
    IC[turn.interactionCard]
  end
  subgraph zoolander [zoolander ChatInteractionCard]
    V[Validate InteractionCardSpec]
    R[Resolve component + legacy alias]
    H[Hydrate hostProps]
    W[Wire outputs to recordBlockEvent]
    D[ChatBlockDiagnosticsProvider per block]
    SUB[Submit + onSubmit]
  end
  subgraph znode_pkg [znode ChatUI]
    B[Block component]
  end
  IC --> V --> R --> H --> D --> W --> B
  B -->|callbacks| W
  B -->|onComponentError via context| W
  W --> SUB
```

1. Parse `turn.interactionCard`; validate against `chat-interaction-card.schema.json`.
2. For each `children[]` entry, resolve `component` (see §5).
3. Merge LLM `props` with host hydration (§6).
4. Wrap in diagnostics provider (§9); inject wired callbacks (§7).
5. Forward journal entries on `onChange`; on submit call `onSubmit` with accumulated `changes[]`.

## 4. Recommended `ChatInteractionCard` API

```tsx
type ChatInteractionCardProps = {
  spec: InteractionCardSpec;
  /** Called for every journal entry (user events and onComponentError). */
  onChange?: (entry: BlockChange) => void;
  /** After card submit with assembled changes. */
  onSubmit?: (result: InteractionSubmission) => void;
  /** Host-only values keyed by blockId → prop name (see chat-blocks-metadata hostProps). */
  hydration?: Record<string, Record<string, unknown>>;
};
```

Keep the implementation in one module (e.g. `features/ai-workflow/interaction-card`).

## 5. Registry resolution

- Map `children[].component` to a dynamic import from `znode/ChatUI`.
- Apply **legacy aliases** from `chat-blocks-metadata.json` (`CustomerScopeBlock` → `TabbedMultiSelect`, etc.).
- **Never** mount molecule names from JSON; only organisms (blocks) and atoms (fallback).

## 6. Hydration

| Source | Props |
| ------ | ----- |
| LLM JSON | Keys in `propsSchema.properties` for that block/atom |
| Host | Keys listed under `hostProps` in metadata (files, drafts, portal state, search values, …) |
| Master card only | `registerCommit`, diagnostics context — **not** in LLM JSON |

Strip any callback-like keys from parsed JSON before spread; attach handlers only in TypeScript.

## 7. Callback bubbling (journal)

Use one helper for every wired output:

```tsx
function recordBlockEvent(blockId: string, event: string, payload: unknown) {
  const entry: BlockChange = {
    blockId,
    event,
    payload,
    timestamp: new Date().toISOString(),
  };
  journal.append(entry);
  onChange?.(entry);
}
```

For each name in `children[].outputs` / `outputEvents`, set the React prop to a wrapper that calls `recordBlockEvent(child.blockId, propName, payload)`.

| Event (examples) | When | Sample |
| ---------------- | ---- | ------ |
| `onDirtyChange` | In-progress edit (master card) | [agent-user-event-change.json](../schemas/samples/agent-user-event-change.json) |
| `onAnswer` | Terminal answer | [agent-user-event-answer.json](../schemas/samples/agent-user-event-answer.json) |
| `onOther` | Free-text other path | (same envelope) |
| `onClick` / `checkedChange` | Atoms-only flows | See `chat-atoms-metadata.json` `output` |
| `onComponentError` | Invalid props at render | [agent-user-event-component-error.json](../schemas/samples/agent-user-event-component-error.json) |

Prop naming must match component APIs ([chat-ui-protocol.md](./chat-ui-protocol.md)).

## 8. Host-only injection

| Prop / mechanism | In `outputs[]`? | Set by |
| ---------------- | --------------- | ------ |
| `registerCommit` | No | Master card |
| `ChatBlockDiagnosticsContext` | No | Master card per block |
| `onDirtyChange`, `onAnswer`, … | Yes (when listed) | `recordBlockEvent` wrappers |

## 9. `ChatBlockDiagnosticsProvider` (implement in zoolander)

znode exports the context object only. Implement the provider beside the master card:

```tsx
import {
  ChatBlockDiagnosticsContext,
  type ChatBlockDiagnostics,
  type ChatPropsValidationError,
} from '@valyx/znode/chat-session/protocol';

export function ChatBlockDiagnosticsProvider({
  blockId,
  onComponentError,
  children,
}: {
  blockId: string;
  onComponentError: (error: ChatPropsValidationError) => void;
  children: React.ReactNode;
}) {
  const value: ChatBlockDiagnostics = {
    blockId,
    componentChain: [],
    onComponentError,
  };
  return (
    <ChatBlockDiagnosticsContext.Provider value={value}>{children}</ChatBlockDiagnosticsContext.Provider>
  );
}
```

Wrap each child block:

```tsx
<ChatBlockDiagnosticsProvider
  blockId={child.blockId}
  onComponentError={(err) => recordBlockEvent(child.blockId, 'onComponentError', err.toJSON())}
>
  <TabbedMultiSelect
    {...mergedProps}
    onDirtyChange={(p) => recordBlockEvent(child.blockId, 'onDirtyChange', p)}
    onAnswer={(ids, label) => recordBlockEvent(child.blockId, 'onAnswer', { ids, label })}
    registerCommit={commitRegistrar}
  />
</ChatBlockDiagnosticsProvider>
```

Nested znode composition (e.g. `ScopedSearchCheckboxList` → `MultiSelectList`) extends `componentChain` via znode `NestChatBlockDiagnostics` so errors identify the full path.

## 10. Props validation errors

- znode components call `validateChatProps` with `useChatBlockDiagnostics()`.
- On failure: **`onComponentError` fires, then `ChatPropsValidationError` is thrown** (report + throw).
- Master card journals `onComponentError` like any other event, then may:
  - Show card-level or per-block error UI (error boundary),
  - Disable submit while a props error exists for that turn,
  - Log telemetry / notify the agent pipeline.

Payload shape (`ComponentErrorPayload`): `componentChain`, `fieldPath`, `message`, optional `blockId`.

## 11. Submit and `registerCommit`

- Respect `spec.submit.disabledUntilDirty` using journal state.
- For blocks like `TabbedMultiSelect` with `submitVariant: 'masterCard'`, use `registerCommit` to run commit logic on card submit before final `onSubmit`.
- Assemble `InteractionSubmission` with all `changes[]` since mount or since last submit.

## 12. Atoms-only fallback

Prefer `turn.interactionCard` + blocks. Use `turn.blocks` + `chat-llm-metadata.json` `atoms[]` only for low-level flows ([agent-session-atoms-example.json](../schemas/samples/agent-session-atoms-example.json)). Same `recordBlockEvent` pattern applies per `blockId`.

## 13. Testing checklist (zoolander)

- [ ] Validate real samples: `agent-interaction-card-customer-scope.json`, `agent-interaction-card-period-choice.json`
- [ ] Each listed `outputs` prop produces a `BlockChange` with correct `event` name
- [ ] Host hydration keys appear on components; callbacks are not in JSON fixtures
- [ ] Invalid block props → `onComponentError` journal entry + error boundary UI
- [ ] Submit blocked when appropriate; successful submit calls `onSubmit` with expected `changes`
- [ ] MF smoke test against published znode remote

## 14. Related samples

| File | Role |
| ---- | ---- |
| [agent-interaction-card-customer-scope.json](../schemas/samples/agent-interaction-card-customer-scope.json) | TabbedMultiSelect card |
| [agent-interaction-card-period-choice.json](../schemas/samples/agent-interaction-card-period-choice.json) | ChoiceList card |
| [agent-session-tabbed-multi-select.json](../schemas/samples/agent-session-tabbed-multi-select.json) | Full session + card |
| [agent-user-event-change.json](../schemas/samples/agent-user-event-change.json) | Journal dirty state |
| [agent-user-event-answer.json](../schemas/samples/agent-user-event-answer.json) | Terminal answer |
| [agent-user-event-component-error.json](../schemas/samples/agent-user-event-component-error.json) | Props validation failure |