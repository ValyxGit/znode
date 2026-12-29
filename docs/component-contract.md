# The component contract

Every znode component, from atom to organism, has the same inputs and outputs, so zoolander can render any of them from
JSON without knowing what happens inside. This page is for people writing components in znode and for people
integrating them into zoolander. The design and its reasons are in [restructure-plan.md](./restructure-plan.md).

## Props in

- Props are JSON data, described by one TypeBox schema per component in `<Name>.schema.ts`. TypeBox only, never zod.
- Schemas are strict (`additionalProperties: false`): an unknown prop, such as `title` instead of `label`, is reported
  through `onError`.
- Build every schema from one of the bases in [`src/contract/props.ts`](../src/contract/props.ts):

| Base                              | For                      | Adds                                                                                        |
| --------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------- |
| `fieldProps(valueSchema, props)`  | **fields**: hold a value | `fieldName` (required), `label`, `description`, `required`, `disabled`, `readOnly`, `value` |
| `actionProps(valueSchema, props)` | **actions**: Button      | `fieldName`, `label` (required), `disabled`, `value`                                        |
| `displayProps(props)`             | **display**: show data   | nothing                                                                                     |

- `value` is the **initial** value only. After the first render the component keeps its own state; changing the prop
  later has no effect.
- A field where the user picks from choices starts with nothing picked: the component never picks a default. Build its
  schema with `choiceFieldProps`, which is `fieldProps` with a `value` description that tells the model not to preselect.
- Choices are always `options: OptionSchema[]`, that is `{ value, label, description?, disabled? }`.

### Naming

| Concept               | Use                                          | Not                                       |
| --------------------- | -------------------------------------------- | ----------------------------------------- |
| Storage key           | `fieldName`                                  | `blockId`                                 |
| Question or heading   | `label`                                      | `title`, `heading`, `legend`              |
| Helper text           | `description`                                | `footerHint`, `subLabel`                  |
| Choices               | `options`                                    | `items`, `presets`, `slots`               |
| Answer                | `value`                                      | `selectedIds`, `draft`, `checked`         |
| Free-text alternative | `allowOther`, `otherLabel`, `otherInputType` | `other: {…}`, `otherOptionLabel`          |
| Text of a sub-part    | `<part><Prop>`, e.g. `searchPlaceholder`     |                                           |
| Capability or toggle  | `allow<X>`, `show<X>`                        |                                           |
| Callbacks             | `onChange`, `onError` only                   | `onAnswer`, `onOther`, `onDirtyChange`, … |

`scripts/conventions.test.ts` fails on the names in the "Not" column. ActivityDetails and BulletList are the
exceptions: their `items` are label–value pairs and points of text, not choices.

### Schema markers

- `x-host: true` (`hostSupplied`) on a prop: zoolander fills it, for example ConnectionForm's saved credentials. It is
  left out of the LLM metadata, so the model never sees or invents it.
- `x-sensitive: true` (`sensitive`) on part of a value, for example a password: zoolander must not forward it to the
  model. The component still sends it up like any other data.

## Events out

```ts
onChange?(e: {
  fieldName: string;
  component: string;            // e.g. "SingleSelect"
  value: Value;                 // the FULL current value, never a patch
  trigger: 'input' | 'commit';  // still editing, or a deliberate choice
  valid: boolean;
  issues?: { path: string; message: string }[];
}): void;

onError?(e: {
  fieldName?: string;           // the outermost field's name
  component: string;            // the component that failed (innermost)
  componentChain: string[];     // outermost → innermost, e.g. ["DateRange", "DateRangeFields"]
  kind: 'props' | 'runtime';
  path: string;                 // JSON pointer into the props, e.g. "/options/2/label"
  message: string;              // a sentence naming the prop, e.g. 'Missing the required prop "options".'
}): void;
```

- There is no event on mount: zoolander already has the initial `value` and `required` from its JSON.
- Internal steps (tabs, search, "Other", opening a row) all end in the same `onChange` carrying the full value.
- One more `trigger`, `select`, says what the user pointed at, not an answer: today, cells in the spreadsheet side panel.
  Its `value` is `{ text, anchorId }`, or null when nothing is selected any more. `text` is the reference, ready for a
  message ("Cell A15 · id · Tab “Annex 1” · recon.xlsx"); `anchorId` is the `id` of an empty element the component keeps
  beside the selection, where zoolander puts its own composer. Any component can send it with `ctx.select(…)`;
  `ctx.child` passes it up as the parent's own, so organisms do nothing for it. It is the only event a display
  component sends. znode never sends the message.
- Components never submit. zoolander reads `valid` from each field's last event.
- One exception: upload fields (FileUpload, FileDropTarget) with an `upload` prop send each picked file to that
  endpoint themselves (see [File uploads](#file-uploads)). They still never submit the card.
- Invalid props never throw. The component reports `onError` once and renders nothing in its place (the host decides what to show), so the rest
  of the card keeps working. Render errors are caught the same way, as `kind: 'runtime'`.
- A props error's `message` is one sentence a person can act on: it names the prop as the JSON writes it and says
  what was expected and what came, e.g. `"options[0]" is missing the required "value".` or
  `Unknown prop "title". Allowed: fieldName, label, …` (host-only props are never listed, and a value inside a host-only or
  sensitive part is never repeated: it is described by its kind, e.g. `not a private value (not shown)`). It is safe to show a
  developer, log, or return to the agent so it can fix its JSON. Shared code: `src/contract/propsErrorMessage.ts`.

## Writing a component

```tsx
export const SingleSelect = defineComponent({
  name: 'SingleSelect',
  tier: 'organism',
  category: 'field',
  propsSchema: SingleSelectPropsSchema,
  valueSchema: SingleSelectValueSchema,
  meta: singleSelectMeta,               // { description, whenToUse, whenNotToUse, answer, llm }
  isEmpty: (value) => …,                // optional: what counts as "no answer" for `required`
  validateValue: (value, props) => […], // optional: checks a schema can't express
  validateProps: (props) => null,       // optional: prop checks a schema can't express, e.g. a script link
  render: function SingleSelectView({ props, ctx }) {
    const [value, setValue] = useState(props.value ?? '');
    …
    ctx.emit(next, 'commit');           // adds fieldName, component, valid and issues
  },
});
```

`defineComponent` validates the props (the schema, then `validateProps`; a problem from either is `onError` with
`kind: 'props'` and nothing rendered), catches render errors, computes `valid` and `issues` from `valueSchema`,
`required`, `isEmpty` and `validateValue`, and attaches `propsSchema`, `valueSchema` and `meta` as statics. `render` is a
React component, so hooks work; give it a name.

### Composing

**Tier rule.** An atom uses no other library component. A molecule is built from atoms. An organism is built from
molecules and atoms. The conventions test checks this from the imports.

**Contract children.** Give a composed contract component the props from `ctx.child(part, onValue)`. Its changes reach
`onValue`, where the parent updates its state and emits **its own** full value. Its errors go up with the parent added
to `componentChain`.

```tsx
const customFields = ctx.child<DateRangeFieldsValue>('custom', (dates, event) => {
  setCustom(dates);
  ctx.emit(dates, event.trigger, event.issues); // a half-typed date is not in the value, so pass the reason on
});

<DateRangeFields {...customFields} value={custom} startLabel={startLabel} />;
```

**Bases.** A parent that needs DOM-level control of an atom (a `ref`, a key handler, a `Kbd` inside a button) uses its
styled primitive, `<Name>Base` (`ButtonBase`, `InputBase`, `KbdBase`, …), from the atom's folder. Bases are not rendered
from JSON and are not exported from the package.

**Layout parts.** ChoiceOptionsList, Popover, Command, SidePanel, DataTableBase and ChatCardSurface take React nodes (a panel, a trigger), so they
have no JSON contract. The component that uses them turns their events into its one `onChange`.

**Side panel.** There is one, `SidePanel`, for anything that needs more room than the card: a spreadsheet, a report, the
records behind a row. It sits beside the chat and opens at half of its parent. The user drags its edge to change its
width, and the chat takes the rest. Put any component and its data in it:

```tsx
<SidePanel open={open} onOpenChange={setOpen} label={name}>
  <Spreadsheet {...ctx.child('sheet')} src={url} fileName={name} />
</SidePanel>
```

The content mounts only while the panel is open, and its events and errors reach the component that opened it, as with
any composed child. Opening a panel closes the one already open, except from inside a panel: the new one then covers it,
and closing it goes back. For an Excel or CSV file use `SpreadsheetPanel` (`molecules/Spreadsheet`), as FileAttachment and
the tables do. The host says where panels go with
`<SidePanelContainer container={element}>`; without it a panel opens over half the window. Don't build another drawer or
modal.

The panel's width changes while its content is on screen, so content follows its container: `w-full`, `min-w-0`, and a
`ResizeObserver` for anything drawn on a canvas, not window breakpoints.

**Labels.** Fields put their label, required marker and description in `FieldFrame`. Organisms that ask the main
question of a card use `<FieldFrame variant="question">`. The size and weight come from `--text-label` and
`--text-description` in `src/styles/theme.css`, one line each for every component; use the `text-label` and
`text-description` classes where `FieldFrame` does not fit.

**Input height.** Every one-line input is `--spacing-control` high (32px, `src/styles/theme.css`). `InputBase`,
`SelectTrigger` and `DateFieldBase` already are, so don't set a height on them; a control you build yourself uses
`h-control`, or `min-h-control` when it grows with its chips. Only an input drawn inside another line or box (a To line,
a spreadsheet's formula bar) sets its own.

### Stories and tests

- One story file per component, next to it, using `args` only (`render` only for overlays that need a trigger). No
  `title`: the sidebar group comes from the folder.
- Required stories: fields have Default, WithValue, Required, Disabled, ReadOnly and InvalidProps; actions have Default,
  Disabled and InvalidProps; display components have Default and InvalidProps.
- `Default` asserts the exact `onChange` event; `InvalidProps` is tagged `invalid-props` and asserts the `onError`
  event. `onChange` and `onError` are `fn()`.
- `scripts/story-args.test.ts` checks that every story's args are valid props (and that `invalid-props` stories are
  not). `Default` args become the component's example in the LLM metadata.
- `scripts/props-errors.test.ts` checks every component the same way: each required prop missing or of the wrong
  type, and an unknown prop, must give one `onError` with that prop's path and a readable message, render nothing and
  never throw; the `Default` args must give none.
- Each component also has a `<Name>.test.tsx` for behaviour the stories don't show.

### LLM metadata

Set `meta.llm: true` for components the model may choose. `npm run metadata` writes
`schemas/chat-llm-metadata.json` from the code; `npm test` fails if the committed file is out of date. Never edit the
file by hand.

For an LLM-facing component (the metadata test enforces each point):

- `meta.whenToUse` says when to pick it.
- `meta.whenNotToUse` gives each case where it is the wrong choice, and names the component to use instead.
- `meta.answer` says what a field or action sends back and what that means for the model. This matters most when a
  value is a request, not an answer, e.g. "show the rows behind this line". Display components have no `answer`.
- Every prop in the `PropsSchema` has a `description` with a concrete example, and units for numbers (bytes, days).
  This includes nested props and array items. Name the props that carry limits (`accept`, `maxSize`, `min`, `max`), so
  the model sets them instead of writing them in the label.
- Add the component to `CHOOSE_COMPONENT` in `scripts/llm-metadata.test.ts`, under what the model needs it for.

[llm-metadata.md](llm-metadata.md) explains what the model needs from the metadata and why.

### Layout hint

`meta.width` tells zoolander's card how much room a field needs; the model never sees it. Set `width: 'compact'` on a
short field that reads well at half a card (Input, Select, DateField, Combobox, SelectCombobox, Checkbox, FileUpload):
consecutive compact fields share a row when the card is wide enough and stack when it is not. Leave it out for
everything else, which then takes a full row.

### File uploads

The model sets `upload: { href, method }` on each FileUpload, copied from the upload details it was given.
`href` must be a plain API path (`^/[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*$`: no scheme, host, `..` or query) and `method`
POST or PUT; anything else is invalid props, so the field reports `onError` and renders nothing. With
it, the component POSTs every picked file at once as multipart field `file` with `credentials: 'include'`, reads `data.id` from the answer and emits `[{ name, size, type, id }]`. Until a file has its `id`
the field reports `valid: false`, so the card's Submit stays disabled; a refused file leaves the list with the
server's `message`, shown as it is, without the `error` code (e.g. `{ "error": "INVALID_ARGUMENT", "message": "postman.zip is not a file a workflow can read. …" }` shows only the message); with no `message`, the field says "<file> was not uploaded: <error>." The host sets `upload.baseUrl` (`x-host`, an http(s) origin) and the component posts to `baseUrl + href`; zoolander always overwrites any `baseUrl` in the JSON with its API origin and never touches the file. The host may also set `upload.headers` (`x-host`): request headers sent with each upload, such as zoolander's `X-Valyx-CSRF-Token`. Names are letters, digits and `-`, values printable ASCII, at most 10; Content-Type is never sent from them, because the browser sets it with the multipart boundary. The component reads `upload` when a file is picked, so a host that re-renders with a new token sends it on the next upload. Without
`upload` the old behaviour stays: the value carries the `File` for the host. Shared code:
`src/components/atoms/FileDropTarget/uploadFiles.ts`.
