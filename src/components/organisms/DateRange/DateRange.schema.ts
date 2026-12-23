import { Type, type Static } from '@sinclair/typebox';
import { IsoDateString, choiceFieldProps, type ComponentMeta } from '@/contract';

/** A preset period the user can pick in one click. */
export const DateRangeOptionSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Sent back as `option` when this period is picked.' }),
    label: Type.String({ description: 'e.g. "Q1 FY26" or "Last 30 days".' }),
    start: IsoDateString,
    end: IsoDateString,
    description: Type.Optional(Type.String({ description: 'Default: the dates, e.g. "1 Apr 2026 – 30 Jun 2026".' })),
    disabled: Type.Optional(Type.Boolean({ description: 'Shown but cannot be picked, e.g. a period not yet closed.' })),
  },
  { additionalProperties: false },
);

const DateOrBlank = Type.Union([IsoDateString, Type.Literal('')], {
  description: 'YYYY-MM-DD, or "" while not chosen.',
});

/**
 * The chosen period. `option` is the preset's `value`; it is absent for a custom range.
 * `other` is the free text from the "Other" row; `start` and `end` are blank then.
 */
export const DateRangeValueSchema = Type.Object(
  {
    start: DateOrBlank,
    end: DateOrBlank,
    option: Type.Optional(
      Type.String({
        minLength: 1,
        description: 'The `value` of the preset the user picked; absent for a custom range.',
      }),
    ),
    other: Type.Optional(Type.String({ minLength: 1, description: 'Free text from the "Other" row.' })),
  },
  { additionalProperties: false },
);

export const DateRangePropsSchema = choiceFieldProps(DateRangeValueSchema, {
  options: Type.Array(DateRangeOptionSchema, {
    minItems: 1,
    maxItems: 8,
    description: 'One to eight preset periods, most likely first, e.g. "Q1 FY27" with its start and end dates.',
  }),
  allowCustomRange: Type.Optional(
    Type.Boolean({ description: 'Offer a "Custom range" row with two date fields. Default true.' }),
  ),
  customLabel: Type.Optional(Type.String({ description: 'Default "Custom range".' })),
  startLabel: Type.Optional(Type.String({ description: 'Custom range start field. Default "Start date".' })),
  endLabel: Type.Optional(Type.String({ description: 'Custom range end field. Default "End date".' })),
  allowOther: Type.Optional(
    Type.Boolean({ description: 'Add an "Other" row for a period described in words, e.g. "since the last audit".' }),
  ),
  otherLabel: Type.Optional(Type.String({ description: 'Accessible name of the "Other" row. Default "Other".' })),
  otherPlaceholder: Type.Optional(Type.String({ description: 'Placeholder of the "Other" row. Default "Other".' })),
  min: Type.Optional(IsoDateString),
  max: Type.Optional(IsoDateString),
  showShortcuts: Type.Optional(Type.Boolean({ description: 'Number keys pick a row. Default true.' })),
});

export type DateRangeProps = Static<typeof DateRangePropsSchema>;
export type DateRangeValue = Static<typeof DateRangeValueSchema>;

export const dateRangeMeta: ComponentMeta = {
  description:
    'A list of preset periods (this quarter, last financial year, …) plus an optional custom start and end date and an optional "Other" text row.',
  whenToUse:
    'The main question of a card is "which period?" and you can offer at least one preset period (`options` needs one or more), e.g. "Q1 FY27" or "Last financial year" for a reconciliation. Without presets, use DateRangeFields.',
  whenNotToUse: 'Not when you have no preset periods to offer (DateRangeFields). Not for one date (DateField).',
  answer:
    '`{ "start", "end" }` as YYYY-MM-DD, plus `option` (the preset\'s `value`) when a preset was picked. With "Other", `other` holds the user\'s words and the dates are "".',
  llm: true,
};
