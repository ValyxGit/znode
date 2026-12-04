# Chat UI protocol (zoolander ↔ @valyx/znode)

LLM metadata (controllable props only): [`../schemas/chat-atoms-llm.json`](../schemas/chat-atoms-llm.json).  
Host registry: [`../schemas/chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json).  
Human index: [chat-atoms-metadata.md](./chat-atoms-metadata.md).  
Sample LLM payloads: [`../schemas/samples/agent-session-atoms-example.json`](../schemas/samples/agent-session-atoms-example.json).

## Dynamic import

```ts
const ui = await import('znode/ChatUI');
const Button = ui.Button;
const PillTabs = ui.PillTabs;
```

Each registry entry uses `componentName` — that named export must exist on the loaded module.

## Message types

| `type`            | Direction       | Purpose                         |
| ----------------- | --------------- | ------------------------------- |
| `agent.session`   | LLM → zoolander | Render a turn (`turn.blocks`)   |
| `agent.userEvent` | User/host → LLM | Event from an interactive block |

`schemaVersion`: `1.0.0` (see registry).

## Render loop

1. Load `chat-atoms-metadata.json` (validate `componentName` against `atoms[]`).
2. `import("znode/ChatUI")` once per session.
3. Walk `turn.blocks`.
4. For each block: `const Comp = ui[block.componentName]`; merge `block.props` with host callbacks from `atoms[].output`.
5. Post `agent.userEvent` when user completes a block with `awaitUser: true`.

**Callbacks are never in LLM JSON.** Map `output` events to React props (`onClick`, `onChange`, …).

## Block shape

```json
{
  "blockId": "b1",
  "componentName": "Button",
  "props": { "variant": "primary", "children": "Submit" },
  "awaitUser": true,
  "outputEvents": ["click"]
}
```

## Extracting data for the LLM

```json
{
  "type": "agent.userEvent",
  "blockId": "b1",
  "event": "click",
  "payload": {}
}
```

Payload shape should match the atom’s `output` entry for that `event`.

## Regenerating

```bash
npm run chat-ui-registry
```

Edit `scripts/build-chat-ui-registry.mjs` when exports or props change; commit the generated JSON.
