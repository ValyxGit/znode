# Core chat UI inventory

Aligned with the chat-session component audit (docx). **Feature-bound** organisms (e.g. `TdsReport`, full conversations) stay in product code and are not exported from `@valyx/chat-ui`.

## Source parity

- Design reference: [ValyxGit/design-ValyxApp](https://github.com/ValyxGit/design-ValyxApp)
- Pinned design reference (shallow clone at scaffold time): `design-ValyxApp` commit `a60782a8e0e58b08201f7355bef9e44ad44d127e`.

## Library exports

| Layer | Exports |
| ----- | ------- |
| Tokens | `ChatCardSurface`, `agentChatCard`, `tdsCard`, `ShimmerText`, `Disclosure`, `FormGroup`, `StatusMessage` |
| Primitives | `src/primitives/*` (Radix + CVA, ported from design `components/ui`) |
| Molecules | Messages, chat chrome (`ChatHeaderActions`, `ChatMenu`, `ChatActionDialog`), questions, `StatusFilterPopover`, `MultiSelectList`, attachments, dictation |
| Templates | `AgentConversationLayout`, `ReconciliationWorkspace` |
| Organisms | `AgentPromptComposer` |

## Renames (audit §3.3)

| Product name | Library export |
| ------------ | -------------- |
| `TdsChatHeaderActions` | `ChatHeaderActions` |
| `TdsChatMenu` | `ChatMenu` |
| `TdsChatActionDialog` | `ChatActionDialog` |
| `TdsCardHeader` | `ChatCardHeader` |
| `TdsWorking` | `WorkingIndicator` |
| `TdsTurnStepper` | `TurnStepper` |
| `TdsQuestionChoices` | `ChoiceQuestion` |