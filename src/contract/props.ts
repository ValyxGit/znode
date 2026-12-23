import { CloneType, FormatRegistry, Type, type TObject, type TProperties, type TSchema } from '@sinclair/typebox';

// TypeBox rejects any `format` it doesn't know, so register the ones the schemas use.
if (!FormatRegistry.Has('date')) FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value));
if (!FormatRegistry.Has('email')) FormatRegistry.Set('email', (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));

/**
 * Shared prop bases. Every PropsSchema is built from one of these, so the same
 * concept always has the same name (see the naming table in docs/restructure-plan.md).
 * Objects are strict: an unknown prop (a typo, `title` instead of `label`) is reported via `onError`.
 */

const fieldName = Type.String({
  minLength: 1,
  description:
    'Key the host stores this answer under, in camelCase, unique within the card, e.g. "sellerLedger". When the answer feeds a workflow input, use that input\'s name.',
});

const VALUE_DESCRIPTION =
  'The answer to show already filled in. Leave it out unless the user answered before or you know the answer for certain. After the first render the component keeps its own state.';

/** The user makes the choice, so the model must not make it for them, however sure it is. */
const CHOICE_VALUE_DESCRIPTION =
  'The choice the user already made, e.g. earlier in the chat. Otherwise leave it out: nothing is chosen at first, and the user chooses. Never preselect a default, a guess or a recommendation; say what you recommend in `description`. After the first render the component keeps its own state.';

/** Props shared by every field: a component that holds a value. */
export function fieldProps<V extends TSchema, P extends TProperties>(
  valueSchema: V,
  properties: P,
  valueDescription = VALUE_DESCRIPTION,
) {
  return Type.Object(
    {
      fieldName,
      label: Type.Optional(
        Type.String({
          description:
            'The question only, in plain words, e.g. "Seller\'s ledger". No formats, limits or "(optional)": limits go in this component\'s own props, explanations in `description`.',
        }),
      ),
      description: Type.Optional(
        Type.String({
          description: 'Helper text under the label: what to give and why, e.g. "The ledger as exported from Tally".',
        }),
      ),
      required: Type.Optional(
        Type.Boolean({
          description: 'True when the card cannot be submitted without this answer. An empty value is then invalid.',
        }),
      ),
      disabled: Type.Optional(
        Type.Boolean({ description: 'Greys the field out so it cannot be used. Rarely needed; leave it out.' }),
      ),
      readOnly: Type.Optional(
        Type.Boolean({
          description:
            'Shows the answer without letting the user change it, e.g. a card from earlier in the chat. Set it together with `value`.',
        }),
      ),
      value: Type.Optional(CloneType(valueSchema, { description: valueDescription })),
      ...properties,
    },
    { additionalProperties: false },
  );
}

/** `fieldProps` for a field where the user picks from choices (radio, checkbox, list): it must start with none picked. */
export function choiceFieldProps<V extends TSchema, P extends TProperties>(valueSchema: V, properties: P) {
  return fieldProps(valueSchema, properties, CHOICE_VALUE_DESCRIPTION);
}

/** Props shared by every action: a control that sends its `value` with trigger `commit` (e.g. Button). */
export function actionProps<V extends TSchema, P extends TProperties>(valueSchema: V, properties: P) {
  return Type.Object(
    {
      fieldName,
      label: Type.String({ description: 'Visible text.' }),
      disabled: Type.Optional(
        Type.Boolean({ description: 'Greys it out so it cannot be pressed. Rarely needed; leave it out.' }),
      ),
      value: Type.Optional(
        CloneType(valueSchema, {
          description: 'The answer sent when it is pressed, e.g. "approve". Default: the label.',
        }),
      ),
      ...properties,
    },
    { additionalProperties: false },
  );
}

/** Props for display components: they show data and report only errors. */
export function displayProps<P extends TProperties>(properties: P): TObject<P> {
  return Type.Object(properties, { additionalProperties: false });
}

/** One choice in a list. Every component with choices uses this shape. */
export const OptionSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Stored in the answer when this option is chosen.' }),
    label: Type.String({ description: 'What the user reads, e.g. "Q1 FY27" or "Acme Traders".' }),
    description: Type.Optional(
      Type.String({ description: 'Muted line under the label that helps the user choose, e.g. "₹2,40,000 overdue".' }),
    ),
    meta: Type.Optional(
      Type.String({ description: 'Short muted text at the end of the row, e.g. a group or status. Lists only.' }),
    ),
    disabled: Type.Optional(Type.Boolean({ description: 'Shown but cannot be chosen, e.g. a period not yet closed.' })),
  },
  { additionalProperties: false },
);

/** ISO calendar date YYYY-MM-DD. */
export const IsoDateString = Type.String({ format: 'date', description: 'YYYY-MM-DD' });

/** Mark a prop as host-supplied: left out of the LLM metadata, filled by zoolander. */
export const hostSupplied = { 'x-host': true } as const;

/** Mark part of a value as sensitive: zoolander must not forward it to the model. */
export const sensitive = { 'x-sensitive': true } as const;
