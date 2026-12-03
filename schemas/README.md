# Chat atoms metadata (LLM ↔ zoolander)

**`chat-atoms-metadata.json`** — **atoms only** (primitives + chat tokens). No molecules.

Each entry in `atoms[]`:

- `componentName` — dynamic import: `const ui = await import('znode/ChatUI'); ui[componentName]`
- `description`, `useCase`
- `props[]` — `required`, `optional`, `llmProvides`, `hostProvides`, `controls`
- `input` — JSON Schema for LLM-injected props
- `output` — events/payloads back to the LLM

`chat-components-metadata.json` is a mirror of the same file.

Regenerate: `npm run chat-ui-registry`

Molecules (CustomerQuestion, Thread, etc.) are **not** in this file — compose atoms in zoolander or add a separate molecules registry later.