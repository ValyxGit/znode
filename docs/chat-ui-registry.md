# Chat UI registry (atoms only)

**LLM:** [`schemas/chat-atoms-llm.json`](../schemas/chat-atoms-llm.json)  
**Host:** [`schemas/chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json) (mirror: `chat-components-metadata.json`)

Molecules and templates are **not** registered here. See Storybook **Molecules / Chat session** and [`molecules-chat-session.md`](./molecules-chat-session.md) for composed UI.

| Field           | Meaning                                                           |
| --------------- | ----------------------------------------------------------------- |
| `componentName` | Named export from `znode/ChatUI`                                  |
| `layer`         | Always `atom` (includes chat tokens)                              |
| `description`   | What it is                                                        |
| `useCase`       | When the model should emit it                                     |
| `props[]`       | `required`, `optional`, `llmProvides`, `hostProvides`, `controls` |
| `input`         | JSON Schema for LLM-injected props                                |
| `output`        | Events/payloads back to the LLM                                   |

Regenerate: `npm run chat-ui-registry` → `scripts/build-chat-ui-registry.mjs`

More detail: [`chat-atoms-metadata.md`](./chat-atoms-metadata.md)
