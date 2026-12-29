# znode: project rules for Claude

znode is a **component library for interactive cards in a chat session**. The user answers the agent through these cards instead of a text box. zoolander, a separate repo, renders the components dynamically from JSON and owns **all orchestration**: the card, the submit, storing answers and the card/answer protocol. **znode ships components only.**

**The approved design is [docs/restructure-plan.md](../docs/restructure-plan.md). Read it before touching any component.** The how-to is [docs/component-contract.md](../docs/component-contract.md). Every component you create or change must follow them.

## Hard rules

1. **No orchestration in znode.** No card spec, renderer, event log, submit logic, answer protocol or card samples.
2. **Schemas use TypeBox (`@sinclair/typebox`) only. Never zod.** ESLint enforces this; don't work around it.
3. **One input/output contract for every component**, whatever its tier (plan, "The single component contract"):
   - Props are JSON data described by one TypeBox `PropsSchema`.
   - Fields take `fieldName` (required), plus `label`, `description`, `required`, `disabled`, `readOnly` and `value` as needed. `value` is only the initial value from JSON; after that the component keeps its own state.
   - The only callbacks are **`onChange`** and **`onError`**. `onChange` always carries the **full** current value. The one exception is trigger `select` (`ctx.select`): what the user pointed at, for zoolander's composer, never an answer.
   - Components never submit.
   - Invalid props and render errors are reported with `onError` and render nothing; zoolander decides what to show. They don't throw.
   - Child errors bubble up with `componentChain` extended.
   - Every component is built with `defineComponent`.
4. **Tier rule:**
   - An atom uses no other library component.
   - A molecule is built from atoms.
   - An organism is built from molecules (and atoms).

   Put a component in the tier its imports put it in.

5. **Prop names follow the plan's naming table**: `label` not `title`, `options` not `items`, `value` not `selectedIds`, and so on.
6. **Removing a component:**
   - Remove it only if it's useless for interactive cards.
   - Or remove it if rebuilding it from JSON is trivial: a flat list of existing fields with no special layout.
   - Otherwise keep it.
7. **Each component lives in one folder** at `src/components/<tier>/<Name>/` and contains `<Name>.tsx`, `<Name>.schema.ts`, `<Name>.stories.tsx`, `<Name>.test.tsx` and `index.ts`.
8. **Never edit generated files by hand**: `schemas/chat-llm-metadata.json` and `dist/`. Change the TypeBox schema or `meta`, then run `npm run metadata`.
9. **Mark host-only and sensitive data in the schema.** Host-supplied props get `x-host: true`. Sensitive value parts, such as passwords, get `x-sensitive: true`.
10. **Bases and parts** (approved at the Phase 5 review):
    - An atom that others compose keeps its styled primitive as `<Name>Base` in `<Name>Base.tsx`; the plain name is the contract component. Parents use the Base when they need DOM control. Bases are not exported from the package.
    - Layout parts have no JSON contract and no stories: ChoiceOptionsList, Popover, Command, SidePanel, DataTableBase, ChatCardSurface. Don't add a part without a reason the plan would accept.
    - `render` is a named function component: `render: function XView({ props, ctx }) { … }`.
    - Compose a contract child with `ctx.child(part, onValue)` and emit the parent's own full value from `onValue`.
    - Labels go through `FieldFrame`; an organism that asks the card's main question uses `variant="question"`.

## Storybook rules

On top of the Storybook skill steps in AGENTS.md:

- **Sidebar:** Introduction, Contract, Foundations, then `Organisms/<Name>`, `Molecules/<Name>`, `Atoms/<Name>`. No other groups and no `id` overrides.
- **Show the real component, as-is.** No chat column, no fake card chrome, no stand-in submit buttons. `preview.tsx` provides only theme and styles.
- **Stories use `args` only.** `render` is allowed only for overlays that need a trigger.
- **Args must be valid against the component's `PropsSchema`.** `onChange` and `onError` are `fn()`.
- **Required stories:** Default, WithValue, Required, Disabled, ReadOnly and InvalidProps (as applicable to the category). Play functions assert the emitted event.

## Commands

```sh
npm run typecheck     # TS 7
npm run lint          # zero warnings
npm run test          # unit, contract, conventions and metadata-drift tests
npm run test:stories  # story tests in the browser
npm run metadata      # regenerate schemas/chat-llm-metadata.json
npm run check         # typecheck + lint + format:check + test
npm run storybook     # dev server on :6006
```

Before calling work done, run `npm run check` and the story tests for the components you changed.

## Working agreements

- The migration (Phases 0–9) is complete. SingleSelect is the reference component: copy its shape for new ones.
- [docs/architecture-analysis.md](../docs/architecture-analysis.md) records the starting state.
