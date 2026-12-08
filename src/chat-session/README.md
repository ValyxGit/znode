# Chat session UI

Generic atoms, molecules, and organisms for interactive chat cards.

```
chat-session/
  atoms/<Name>/         # LLM-facing + TypeBox *.schema.ts
  molecules/<Name>/
  organisms/<Name>/     # DateRangePicker, ChoiceList, TabbedMultiSelect, …
  protocol/             # TypeBox shared types, validateChatProps
```

All three tiers are LLM-facing. See `docs/chat-interaction-catalog.md` and `schemas/chat-llm-metadata.json`.
