# Chat UI schemas

## Layout (4 registry files + samples)

| File                                    | Audience   | Contents                                                                        |
| --------------------------------------- | ---------- | ------------------------------------------------------------------------------- |
| **`chat-llm-metadata.json`**            | LLM        | Generated — read **`documentStructure`** in order; `propsSchema` per block/atom |
| **`chat-llm-blocks-metadata.json`**     | LLM        | Slim bundle — five patterns + block organisms with full **`propsSchema`**       |
| **`chat-atoms-metadata.json`**          | Host       | Generated — `hostProps`, `input`, `output`                                      |
| **`chat-blocks-metadata.json`**         | Host       | Generated — blocks, patterns, `hostProps`                                       |
| **`chat-interaction-card.schema.json`** | Validation | JSON Schema for `InteractionCardSpec`                                           |

**LLM prompts:** load **`chat-llm-metadata.json`** starting with `preface` → `layering` → `decisionOrder` → `patterns` → `blocks` / `atoms`.  
**Host runtime / hydration:** `chat-blocks-metadata.json` + `chat-atoms-metadata.json`. **zoolander master card:** [../docs/zoolander-master-card-integration.md](../docs/zoolander-master-card-integration.md).

`propsSchema.properties` lists every prop the model may set; `required` marks mandatory keys only (optional props remain in `properties` without being required).

Regenerate JSON registries (writes and runs Prettier on `schemas/*.json`):

```bash
npm run chat-ui-registry
```

CI also runs `scripts/verify-llm-schema-parity.mjs` (TypeBox `*LlmPropsSchema` vs `chat-blocks-llm-schemas.mjs` / `chat-molecules-llm-schemas.mjs`) via `scripts/verify-generic-ui.sh`.

Sources:

- Atoms: `scripts/build-chat-ui-registry.mjs` + `scripts/chat-atoms-llm-enrichments.mjs`
- Blocks & patterns: `scripts/chat-blocks-registry.mjs`

Guide: [../docs/chat-interactive-ui.md](../docs/chat-interactive-ui.md)

## Samples (`samples/`)

| File                                         | Purpose                      |
| -------------------------------------------- | ---------------------------- |
| `agent-interaction-card-customer-scope.json` | `multiSelectScope` card      |
| `agent-interaction-card-period-choice.json`  | `ChoiceList` / single-select |
| `agent-session-tabbed-multi-select.json`     | Session + `interactionCard`  |
| `agent-session-atoms-example.json`           | Atoms-only fallback          |
| `agent-user-event-answer.json`               | Submit / `answer`            |
| `agent-user-event-change.json`               | Journal / `change`           |
| `agent-user-event-component-error.json`      | Journal / `onComponentError` |
