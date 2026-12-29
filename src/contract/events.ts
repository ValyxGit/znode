import { Type, type Static } from '@sinclair/typebox';

/**
 * The two events every component sends up. zoolander's master card listens for both
 * and stores them against `fieldName`; it never needs to know what happened inside.
 */

/** `input`: the value is still being edited (typing, toggling). `commit`: a deliberate choice (pick an option, press a button). */
export const ChangeTriggerSchema = Type.Union([Type.Literal('input'), Type.Literal('commit')]);
export type ChangeTrigger = Static<typeof ChangeTriggerSchema>;

/** One reason the current value is not valid (e.g. required but empty, end before start). */
export const ValueIssueSchema = Type.Object(
  {
    path: Type.String({ description: 'JSON pointer into the value; "/" for the whole value.' }),
    message: Type.String(),
  },
  { additionalProperties: false },
);
export type ValueIssue = Static<typeof ValueIssueSchema>;

export const ChangeEventSchema = Type.Object(
  {
    fieldName: Type.String(),
    component: Type.String(),
    value: Type.Unknown({ description: 'The full current value, never a patch.' }),
    trigger: ChangeTriggerSchema,
    valid: Type.Boolean(),
    issues: Type.Optional(Type.Array(ValueIssueSchema)),
  },
  { additionalProperties: false },
);
export type ChangeEvent<V = unknown> = Omit<Static<typeof ChangeEventSchema>, 'value'> & { value: V };

/**
 * The user pointed at part of what a component shows, e.g. some cells of a spreadsheet; null when nothing is selected
 * any more. It goes through `onChange` like every event, but it is not an answer: the host keeps the latest one and may
 * put a composer beside it, to send a message about it.
 */
export type SelectEvent = {
  fieldName: string;
  component: string;
  value: {
    /** Where the user pointed, as text for the message, e.g. "Cell A15 · id · Tab “Annex 1” · recon.xlsx". */
    text: string;
    /** `id` of an empty element the component keeps beside the selection, for the host's composer. */
    anchorId: string;
  } | null;
  trigger: 'select';
  valid: true;
};

export const ErrorKindSchema = Type.Union([Type.Literal('props'), Type.Literal('runtime')]);
export type ErrorKind = Static<typeof ErrorKindSchema>;

export const ErrorEventSchema = Type.Object(
  {
    fieldName: Type.Optional(Type.String()),
    component: Type.String({ description: 'The component that failed (innermost).' }),
    componentChain: Type.Array(Type.String(), { description: 'Outermost → innermost, ending with `component`.' }),
    kind: ErrorKindSchema,
    path: Type.String({ description: 'JSON pointer into the failing props; "/" for runtime errors.' }),
    message: Type.String(),
  },
  { additionalProperties: false },
);
export type ErrorEvent = Static<typeof ErrorEventSchema>;

export type OnChange<V = unknown> = (event: ChangeEvent<V> | SelectEvent) => void;
export type OnError = (event: ErrorEvent) => void;
