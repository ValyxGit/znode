import { Type, type Static } from '@sinclair/typebox';
import { IsoDateString, fieldProps, type ComponentMeta } from '@/contract';

/** YYYY-MM-DD, or "" while no date is chosen. */
export const DateFieldValueSchema = Type.Union([IsoDateString, Type.Literal('')]);

export const DateFieldPropsSchema = fieldProps(DateFieldValueSchema, {
  min: Type.Optional(IsoDateString),
  max: Type.Optional(IsoDateString),
});

export type DateFieldProps = Static<typeof DateFieldPropsSchema>;

export const dateFieldMeta: ComponentMeta = {
  description: 'One calendar date.',
  whenToUse:
    'A single date such as a due date or an "as on" date. For a start and an end date use one DateRangeFields (or DateRange with presets), not two DateFields.',
  whenNotToUse: 'Not for a start and an end date (DateRangeFields, or DateRange with presets).',
  answer: 'The date as YYYY-MM-DD, or "" when none is picked.',
  width: 'compact',
  llm: true,
};
