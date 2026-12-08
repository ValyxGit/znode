# Chat UI registry

Setup: **[chat-interactive-ui.md](./chat-interactive-ui.md)**.

## Files (`schemas/`)

| File                                                                                | Role                                                                                                          |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`chat-llm-metadata.json`](../schemas/chat-llm-metadata.json)                       | **LLM** — full bundle: patterns, blocks, molecules, atoms + **`propsSchema`**                                 |
| [`chat-llm-blocks-metadata.json`](../schemas/chat-llm-blocks-metadata.json)         | **LLM** — slim bundle: five patterns (`singleSelectList` … `structuredEdit`) and block **`propsSchema`** only |
| [`chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json)                   | **Host** — `hostProps` (callbacks), full `input` / `output` per atom                                          |
| [`chat-blocks-metadata.json`](../schemas/chat-blocks-metadata.json)                 | **Host** — blocks, patterns, `hostProps` per block                                                            |
| [`chat-interaction-card.schema.json`](../schemas/chat-interaction-card.schema.json) | Validate `InteractionCardSpec`                                                                                |

**LLM rule of thumb:** only set keys listed under `propsSchema.properties` for that component. Keys in `propsSchema.required` must be present.

Regenerate: `npm run chat-ui-registry`

Edit blocks: `scripts/chat-blocks-registry.mjs` · block props JSON Schema: `scripts/chat-blocks-llm-schemas.mjs` · atoms: `scripts/build-chat-ui-registry.mjs` + `scripts/chat-atoms-llm-enrichments.mjs`
