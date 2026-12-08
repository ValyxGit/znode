# Storybook coverage

Sidebar: **`Chat session`** → **Organisms** | **Molecules** | **Atoms** (see `.storybook/main.ts` `storySorts`).

| Tier          | Path                                          | Purpose                                                                                                          |
| ------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Organisms** | `src/chat-session/organisms/**/*.stories.tsx` | LLM **blocks** (`TabbedMultiSelect`, `ChoiceList`, …) + **Registry** index; card chrome via `StoryCardDecorator` |
| **Molecules** | `src/chat-session/molecules/stories/`         | Interaction **patterns** (multi-select scope, date range, file and portal, …) and dashboard-parity molecules     |
| **Atoms**     | `src/chat-session/atoms/<Name>/`              | Tier-1 controls the LLM may compose in atoms-only fallback                                                       |

`ChatInteractionCard` (master card) lives in **zoolander**, not znode. Organisms **Registry** lists block names and sample JSON paths.

Legacy story `id` values (e.g. `molecules-chat-session-molecules-structured-edit`) remain on some CSF meta for bookmarks.

If folders are missing, reset the dev index:

```bash
npm run storybook:reset
```

Turn off **Show new and modified stories since last commit** in the sidebar filters.

```bash
npm run diagnostics
npm run check
```

Use the **/ui-review** skill to inspect changed components in Storybook.

**Hugeicons:** Pro shims unless `@hugeicons-pro/*` is installed locally.
