# znode

Components for **interactive cards in a chat session**: the user answers the agent through these cards instead of a
text box. znode ships the components only. The host, zoolander, renders them from JSON and owns the card, the submit,
storing answers and the protocol with the agent.

Every component has the same contract: JSON props in (checked against a TypeBox schema), and two events out,
`onChange` with the full current value and `onError`. See [docs/component-contract.md](./docs/component-contract.md).

## Components

| Tier      | Components                                                                                                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organisms | SingleSelect, MultiSelect, DateRange, ConnectionForm, FileAttachment                                                                                                                          |
| Molecules | CheckboxList, Combobox, SelectCombobox, DateRangeFields, FileUpload, EmailDraft, ChatCardHeader                                                                                               |
| Atoms     | Input, Textarea, Select, RadioGroup, Checkbox, DateField, PillTabs, Button, ActivityDetails, BulletList, Label, Kbd, Separator, Skeleton, CardIcon, FileDropTarget, FileTile, ChatCardSurface |

Each one carries `propsSchema`, `valueSchema` and `meta` as statics. The components the model may choose are described
in [`schemas/chat-llm-metadata.json`](./schemas/chat-llm-metadata.json), which is generated from the code.

## Use in a host

```ts
const { SingleSelect } = await import('znode/ChatUI'); // Module Federation

<SingleSelect
  fieldName="period"
  label="Which period should I reconcile?"
  options={[
    { value: 'q1', label: 'Q1 FY27' },
    { value: 'q2', label: 'Q2 FY27' },
  ]}
  onChange={(e) => answers.set(e.fieldName, e)} // { fieldName, component, value, trigger, valid, issues? }
  onError={(e) => report(e)} //                     { fieldName?, component, componentChain, kind, path, message }
/>;
```

Components never submit. Read `valid` from the last `onChange` of each field to decide whether the card can be sent.

### Module Federation

Remote name `znode`; artifacts `dist/remoteEntry.js` plus chunks.

| Expose         | Contents                                   |
| -------------- | ------------------------------------------ |
| `znode/ChatUI` | Components and contract types, plus styles |
| `znode/styles` | Styles only                                |

Share `react` and `react-dom` as singletons in the host.

### Package exports

`.` and `./ChatUI` (components and contract types), `./styles.css`, `./schemas/chat-llm-metadata.json` and `./remote`.

Hosts install a release from its git tag, e.g. `"@valyx/znode": "git+https://github.com/ValyxGit/znode.git#1.0.0"`.
Each tag carries its built `dist/`, so installing znode only fetches files: it does not install znode's
devDependencies or build it. The remote bundles everything except React, so every package is a `devDependency`:
installing znode adds nothing to the host's own dependency tree.

Release with `npm version <x.y.z>`: its `version` script regenerates the metadata with the new version, builds `dist/`
and stages both, so the release commit and its tag hold the build. Then push the commit and the tag. `dist/` on `main`
is the last release's build; run `npm run build` after pulling to work against the current source.

## Develop

Requires Node 22.12+ and npm 10+.

```sh
npm run storybook     # dev server on :6006
npm run check         # typecheck (TS 7) + lint + format check + unit, contract, conventions and metadata tests
npm run test:stories  # story tests in the browser, with accessibility checks
npm run metadata      # regenerate schemas/chat-llm-metadata.json after changing a schema or meta
npm run build         # Vite ESM + remoteEntry.js, then type declarations
```

Each component lives in `src/components/<tier>/<Name>/` with `<Name>.tsx`, `<Name>.schema.ts`, `<Name>.stories.tsx`,
`<Name>.test.tsx` and `index.ts`. [`scripts/conventions.test.ts`](./scripts/conventions.test.ts) checks the layout, the
tier rule and the prop names. Read [docs/component-contract.md](./docs/component-contract.md) before adding one.

TypeScript 7 (`@typescript/native`) runs `typecheck` and `build:types`. ESLint uses the TypeScript 6 API through the
`typescript` → `@typescript/typescript6` alias.

### Icons

Icons are SVGs exported from the Figma design file into [`src/icons/svg/`](./src/icons/svg/), drawn on a 16px grid in
`currentColor`. To add one, export it from Figma, save it there with a kebab-case name, and run `npm run icons` to
regenerate `src/icons/icons.generated.ts`. Render it with `<Icon icon={NameIcon} />` from `@/icons`. Icons a card can name
in JSON are listed in [`src/lib/icons.ts`](./src/lib/icons.ts).
