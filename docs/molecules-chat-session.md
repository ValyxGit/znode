# Chat-session molecules

Aligned to Home agent chat on [valyx-dashboard](https://valyx-dashboard.vercel.app/) (`AgentHomePage` / `agent-home` in design-ValyxApp).

Molecules are **slot-sized** UI reused across TDS, finance, and collections **conversation shells**. Feature organisms (`LiveTdsConversation`, Apex*, Collections*) stay in product.

## Shell model

| Layer     | In znode                                             |
| --------- | ---------------------------------------------------- |
| Template  | `AgentConversationLayout`, `ReconciliationWorkspace` |
| Organism  | `AgentPromptComposer`                                |
| Molecules | `src/molecules/chat-session/*`                       |

## Catalog (dashboard slot → export)

| Domain        | Molecules                                                                                                       | Role                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **messages**  | `AgentAssistantText`, `AgentUserMessage`, `AgentNeedsAttention`                                                 | Transcript + home attention                   |
| **chrome**    | `AgentChatTitle`, `ChatHeaderActions`, `ChatMenu`, `ChatActionDialog`                                           | Title + header actions                        |
| **rail**      | `ChatRailEntry`                                                                                                 | Single session row (not full `AgentChatRail`) |
| **turns**     | `WorkingIndicator`, `ChatCardHeader`, `ToolStatus`, `TurnStepper`, `FileReceipt`                                | In-thread working / step chrome               |
| **questions** | `QuestionFrame`, `ChoiceQuestion`, `ChoiceOptionRow`, `DateRangeQuestion`, `UploadQuestion`, `CustomerQuestion` | Guided inputs inside a turn                   |
| **selection** | `MultiSelectList`                                                                                               | Checkbox helper (not form multi-select)       |
| **composer**  | `AgentPromptUploadMenu`, `useAgentPromptAttachments`, file-target helpers                                       | Composer accessories                          |
| **details**   | `ActivityDetails`                                                                                               | Label–value rows inside cards                 |
| **drafts**    | `EmailDraftCard`                                                                                                | To / subject / body draft surface             |

## Multi-select (demo → Storybook)

| valyx-dashboard                                          | Storybook                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| TDS turn → Customers / Segments tabs, search, checkboxes | **Thread → TDS — scope customers (interactive)** — `CustomerQuestion` in a live turn |
| Design system → “Combobox (multi-select)” chips          | **Atoms / Combobox → Multi-select (customer segments)**                              |
| Form single segment                                      | **Atoms / Combobox → Single-select (SelectCombobox)**                                |

`MultiSelectList` is only a small checkbox-list helper — not the dashboard multi-select.

## Outside chat-session molecules

| Piece                 | Where                                                          |
| --------------------- | -------------------------------------------------------------- |
| `StatusFilterPopover` | `src/molecules/filters/` (grid/table filter — not a chat slot) |
| `ConnectionCard`      | `_internal` (portal sign-in; product-heavy)                    |

## Scalability rules

1. One molecule ≈ one chat UI slot; compose atoms; no workflow state machines.
2. Co-locate `*.stories.tsx` under the domain folder.
3. Export from `chat-session/index.ts`; keep legacy shims under `src/molecules/` when needed.
4. Do **not** port `AgentChatRail`, `AgentHomeComposer`, or full conversation organisms as molecules.

## Storybook

**Molecules / Chat session** only: **Thread** (interactive) → **Layout** → **Atoms** (primitives) → **Parts** (slots).

See [STORYBOOK.md](./STORYBOOK.md) and [atoms-chat-catalog.md](./atoms-chat-catalog.md).
