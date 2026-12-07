# Chat atoms (Storybook + LLM)

**Chat session → Atoms** in Storybook lists tier-1 primitives under `src/chat-session/atoms/<Name>/`.

Pattern demos and block assemblies live under **Molecules** and **Organisms** — see [STORYBOOK.md](./STORYBOOK.md).

**LLM:** [`chat-llm-metadata.json`](../schemas/chat-llm-metadata.json) → `atoms[]` with `propsSchema`.  
**Host:** [`chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json) → `hostProps`.

Internal list molecules (`MultiSelectList`, `ScopedSearchCheckboxList`) have no atom stories — they appear under **Molecules** pattern folders.

**Date:** prefer **`DateRangeBlock`** / **`ChoiceBlock`** (Organisms) for periods; **`DateField`** atom for atoms-only custom ranges.

Regenerate metadata: `npm run chat-ui-registry`.
