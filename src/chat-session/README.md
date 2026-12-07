# Chat session

```
chat-session/
  atoms/<Name>/       ← 30 components (Button, Checkbox, ChatCardSurface, ChatCardHeader, …)
  molecules/<Name>/   ← transcript, choices, questions, …
  organisms/<Name>/     ← CustomerScopeBlock, Blocks/ (registry story)
  molecules/stories/  ← pattern demos only
```

Storybook: **Chat session → Atoms** (listed first), then Molecules, then Organisms.

`src/primitives/*.ts` are thin re-exports for old `@/primitives/*` import paths; source of truth is `atoms/<Name>/`.
