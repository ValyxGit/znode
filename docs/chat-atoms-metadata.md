# Chat atoms metadata

**LLM catalog:** [`schemas/chat-atoms-llm.json`](../schemas/chat-atoms-llm.json) — use in system prompts / tool context.

**Host registry:** [`schemas/chat-atoms-metadata.json`](../schemas/chat-atoms-metadata.json)

**Scope:** **Atoms only** — 26 exports (primitives + `ChatCardSurface`, `ShimmerText`, `Disclosure`). Molecules are intentionally excluded.

## Dynamic import

```ts
const ui = await import('znode/ChatUI');
const Button = ui.Button;
const Combobox = ui.Combobox;
```

## Atom list

| componentName                                       | Role in chat                   |
| --------------------------------------------------- | ------------------------------ |
| Button                                              | Submit, choices, chrome        |
| Checkbox                                            | Customer list multi-select     |
| Combobox                                            | Multi-select chips (form-side) |
| SelectCombobox                                      | Single searchable select       |
| Select                                              | Short enum                     |
| RadioGroup                                          | Vertical single choice         |
| Input                                               | Search, free text              |
| Textarea                                            | Composer text                  |
| Label                                               | Field labels                   |
| DateField                                           | Period dates                   |
| PillTabs                                            | Customers / Segments           |
| Card                                                | In-thread surfaces             |
| ChatCardSurface, ShimmerText, Disclosure            | Chat tokens                    |
| Kbd, Separator, ScrollArea, Skeleton                | Chrome                         |
| ButtonGroup, InputGroup                             | Layout helpers                 |
| Dialog, AlertDialog, DropdownMenu, Popover, Tooltip | Overlays                       |

Full `props`, `input`, `output` per atom: open the JSON.

## Sample

[`schemas/samples/agent-session-atoms-example.json`](../schemas/samples/agent-session-atoms-example.json)

Regenerate: `npm run chat-ui-registry`
