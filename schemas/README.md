# Chat atoms metadata (LLM ↔ zoolander)

| File                                | Audience                                                                                                               |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **`chat-atoms-llm.json`**           | **LLM** — controllable props only, rich descriptions, `userEvents`, protocol rules (no `llmProvides` / `hostProvides`) |
| **`chat-atoms-metadata.json`**      | **Host (zoolander)** — full prop list, `input` / `output`, `dynamicImport`                                             |
| **`chat-components-metadata.json`** | Mirror of host registry                                                                                                |

Regenerate all three: `npm run chat-ui-registry`  
Enrich LLM copy: `scripts/chat-atoms-llm-enrichments.mjs`  
Source of truth for atoms: `scripts/build-chat-ui-registry.mjs`

Molecules are not registered — compose atoms in `agent.session` or add a molecules registry later.
