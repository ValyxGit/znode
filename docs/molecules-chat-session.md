# Chat-session UI

Aligned to Home agent chat on [valyx-dashboard](https://valyx-dashboard.vercel.app/) (`agent-home` in design-ValyxApp).

## Folder layout (`src/chat-session/`)

```
chat-session/
  atoms/<Name>/           # Tier-1 LLM atoms (+ Storybook)
  molecules/              # Internal mechanics; molecules/stories/ for pattern demos
  organisms/<BlockName>/  # LLM blocks (one folder per block, like atoms)
  molecules/stories/      # Pattern mechanics (not block JSON names)
  _internal/              # Legacy TDS helpers (dashboard parity)
```

`src/primitives/` holds thin re-exports for stable imports (`@/primitives/button` → atoms). Package-only shell components (`Calendar`, `DataGrid`, …) export from `@valyx/znode` but are not Chat session Storybook tiers.

Story fixtures: `src/storybook/` (`StoryCardDecorator`, upload/scope helpers).

## Layers

See **[chat-interaction-catalog.md](./chat-interaction-catalog.md)** for patterns and LLM rules.

| Layer    | LLM emits? | Location                        | Examples                                                                                         |
| -------- | ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------ |
| Organism | No         | zoolander `ChatInteractionCard` | JSON spec, change journal, submit                                                                |
| Block    | **Yes**    | `organisms/<Name>/`             | `TabbedMultiSelect`, `ChoiceList`, `DateRangePicker`, … (legacy alias names resolve in the host) |
| Molecule | No         | `molecules/*`                   | `ChoiceOptionsList`                                                                              |
| Atom     | Yes        | `atoms/*`                       | `DateField`, `Checkbox`, …                                                                       |

Card title: **`spec.header`** only.

## Storybook

**[STORYBOOK.md](./STORYBOOK.md)** — **Organisms → Molecules → Atoms** under `Chat session`.

See [chat-ui-protocol.md](./chat-ui-protocol.md) and [chat-interactive-ui.md](./chat-interactive-ui.md).
