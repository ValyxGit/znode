# Storybook coverage

One tree: **Molecules / Chat session**.

| Sidebar    | What                                        |
| ---------- | ------------------------------------------- |
| **Thread** | Interactive turns (start here)              |
| **Layout** | Split workspace (`ReconciliationWorkspace`) |
| **Atoms**  | Primitives + chat tokens used in agent chat |
| **Parts**  | Slot molecules for wiring                   |

Atom semantics: [atoms-chat-catalog.md](./atoms-chat-catalog.md).

```bash
npm run diagnostics
npm run check    # typecheck + lint + format:check + vitest
```

Vitest smoke tests live under `src/**/__tests__/**` (same layout as zoolander). Playwright is not used in this package.

**Hugeicons:** Pro shims unless `@hugeicons-pro/*` is installed locally.
