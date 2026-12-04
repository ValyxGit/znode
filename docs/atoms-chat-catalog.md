# Chat session building blocks

All Storybook atoms live under **Molecules / Chat session / Atoms** (same layer as Thread and Parts).

## Selection

| Need                   | Component                                     |
| ---------------------- | --------------------------------------------- |
| Multi-select in a turn | `Checkbox` lists (`CustomerQuestion`)         |
| Multi-select on forms  | `Combobox` chips                              |
| Single, searchable     | `SelectCombobox`                              |
| Short enum             | `Select`                                      |
| Vertical single choice | `RadioGroup`                                  |
| Numbered shortcuts     | `Kbd` + `Button` → molecule `ChoiceOptionRow` |

## Atoms in Storybook

`button`, `button-group`, `input`, `textarea`, `label`, `checkbox`, `combobox`, `select`, `radio-group`, `date-field`, `input-group`, `kbd`, `pill-tabs`, `card`, `dialog`, `alert-dialog`, `dropdown-menu`, `popover`, `tooltip`, `separator`, `scroll-area`, `skeleton`, and tokens `ChatCardSurface`, `ShimmerText`, `Disclosure`.

Grid/shell primitives (`DataGrid`, `SidePanel`, …) stay in the package but are not listed in Storybook — they are not chat building blocks.
