# Core chat UI inventory

Aligned with Home chat on [valyx-dashboard](https://valyx-dashboard.vercel.app/). Feature-bound organisms (e.g. `TdsReport`, full conversations) are not exported from `@valyx/znode`.

## Source parity

- Design reference: [ValyxGit/design-ValyxApp](https://github.com/ValyxGit/design-ValyxApp)
- Molecule map: [molecules-chat-session.md](./molecules-chat-session.md)
- Building blocks: [atoms-chat-catalog.md](./atoms-chat-catalog.md) (Storybook)
- **Interactive UI (BE + LLM):** [chat-interactive-ui.md](./chat-interactive-ui.md)
- **Interaction catalog:** [chat-interaction-catalog.md](./chat-interaction-catalog.md)
- LLM: [`schemas/chat-llm-metadata.json`](../schemas/chat-llm-metadata.json) (generated)
- Host metadata: [`schemas/chat-blocks-metadata.json`](../schemas/chat-blocks-metadata.json) · [`schemas/chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json)

## Library exports

| Layer        | Exports                                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Primitives   | `src/primitives/*` shims → `src/chat-session/atoms/*` — tier-1 chat atoms incl. **`ChatCardSurface`**, **`ShimmerText`**, **`Disclosure`** |
| Chat session | `src/chat-session/{atoms,molecules,organisms,protocol}` — blocks in `organisms/` (master card in zoolander)                                |

## Renames (audit §3.3)

| Product name             | Library export                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `TdsChatHeaderActions`   | `ChatHeaderActions`                                                                 |
| `TdsChatMenu`            | `ChatMenu`                                                                          |
| `TdsChatActionDialog`    | `ChatActionDialog`                                                                  |
| `TdsWorking`             | `WorkingIndicator`                                                                  |
| `TdsCardHeader`          | `ChatInteractionCard` `spec.header` (not a JSON block)                              |
| `TdsCustomerQuestion`    | `TabbedMultiSelect` (host aliases include `CustomerScopeBlock`, `CustomerQuestion`) |
| `TdsQuestionChoices`     | `ChoiceList` (host aliases include `ChoiceBlock`, `ChoiceQuestion`)                 |
| `ReconciliationQuestion` | `QuestionFrame`                                                                     |
| —                        | **`ChatInteractionCard`** (zoolander host organism)                                 |
