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
  description: 'Key the host stores this answer under. Unique within the card.',
});

/** Props shared by every field: a component that holds a value. */
export function fieldProps<V extends TSchema, P extends TProperties>(valueSchema: V, properties: P) {
  return Type.Object(
    {
      fieldName,
      label: Type.Optional(Type.String({ description: 'The question or heading shown to the user.' })),
      description: Type.Optional(Type.String({ description: 'Helper text under the label.' })),
      required: Type.Optional(Type.Boolean({ description: 'An empty value is reported as invalid.' })),
      disabled: Type.Optional(Type.Boolean()),
      readOnly: Type.Optional(Type.Boolean()),
      value: Type.Optional(
        CloneType(valueSchema, {
          description: 'Initial value. After the first render the component keeps its own state.',
        }),
      ),
      ...properties,
    },
    { additionalProperties: false },
  );
}

/** Props shared by every action: a control that sends its `value` with trigger `commit` (e.g. Button). */
export function actionProps<V extends TSchema, P extends TProperties>(valueSchema: V, properties: P) {
  return Type.Object(
    {
      fieldName,
      label: Type.String({ description: 'Visible text.' }),
      disabled: Type.Optional(Type.Boolean()),
      value: Type.Optional(CloneType(valueSchema, { description: 'Value sent with `onChange` when activated.' })),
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
    label: Type.String(),
    description: Type.Optional(Type.String()),
    meta: Type.Optional(
      Type.String({ description: 'Short muted text at the end of the row, e.g. a group or status. Lists only.' }),
    ),
    disabled: Type.Optional(Type.Boolean()),
  },
  { additionalProperties: false },
);

/** ISO calendar date YYYY-MM-DD. */
export const IsoDateString = Type.String({ format: 'date', description: 'YYYY-MM-DD' });

/** Mark a prop as host-supplied: left out of the LLM metadata, filled by zoolander. */
export const hostSupplied = { 'x-host': true } as const;

/** Mark part of a value as sensitive: zoolander must not forward it to the model. */
export const sensitive = { 'x-sensitive': true } as const;
