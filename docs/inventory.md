# Core chat UI inventory

Aligned with Home chat on [valyx-dashboard](https://valyx-dashboard.vercel.app/). Feature-bound organisms (e.g. `TdsReport`, full conversations) are not exported from `@valyx/znode`.

## Source parity

- Design reference: [ValyxGit/design-ValyxApp](https://github.com/ValyxGit/design-ValyxApp)
- Molecule map: [molecules-chat-session.md](./molecules-chat-session.md)
- Building blocks: [atoms-chat-catalog.md](./atoms-chat-catalog.md) (Storybook)
- LLM: [`schemas/chat-atoms-llm.json`](../schemas/chat-atoms-llm.json) · Host: [`schemas/chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json), [chat-atoms-metadata.md](./chat-atoms-metadata.md)

## Library exports

| Layer              | Exports                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| Tokens             | `ChatCardSurface`, `agentChatCard`, `tdsCard`, `ShimmerText`, `Disclosure`, `FormGroup`, `StatusMessage`        |
| Primitives         | `src/primitives/*` — tier-1 chat atoms + **`RadioGroup`**; form multi-select = **Combobox**                     |
| Molecules          | `src/molecules/chat-session/*` — messages, chrome, rail, turns, questions, selection, composer, details, drafts |
| Filters (non-chat) | `StatusFilterPopover` in `src/molecules/filters/`                                                               |
| Templates          | `AgentConversationLayout`, `ReconciliationWorkspace`                                                            |
| Organisms          | `AgentPromptComposer`                                                                                           |

## Renames (audit §3.3)

| Product name             | Library export      |
| ------------------------ | ------------------- |
| `TdsChatHeaderActions`   | `ChatHeaderActions` |
| `TdsChatMenu`            | `ChatMenu`          |
| `TdsChatActionDialog`    | `ChatActionDialog`  |
| `TdsCardHeader`          | `ChatCardHeader`    |
| `TdsWorking`             | `WorkingIndicator`  |
| `TdsTurnStepper`         | `TurnStepper`       |
| `TdsQuestionChoices`     | `ChoiceQuestion`    |
| `TdsCustomerQuestion`    | `CustomerQuestion`  |
| `ReconciliationQuestion` | `QuestionFrame`     |
