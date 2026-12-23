import { Type, type Static } from '@sinclair/typebox';
import { IsoDateString, fieldProps, type ComponentMeta } from '@/contract';

/** YYYY-MM-DD, or "" while no date is chosen. */
export const DateFieldValueSchema = Type.Union([IsoDateString, Type.Literal('')]);

export const DateFieldPropsSchema = fieldProps(DateFieldValueSchema, {
  min: Type.Optional(Type.String({ format: 'date', description: 'Earliest date allowed, YYYY-MM-DD.' })),
  max: Type.Optional(Type.String({ format: 'date', description: 'Latest date allowed, YYYY-MM-DD.' })),
});

export type DateFieldProps = Static<typeof DateFieldPropsSchema>;

export const dateFieldMeta: ComponentMeta = {
  description: 'One calendar date: the user types it (DD/MM/YYYY) or picks it from a calendar.',
  whenToUse:
    'A single date such as a due date or an "as on" date. For a start and an end date use one DateRangeFields (or DateRange with presets), not two DateFields.',
  whenNotToUse: 'Not for a start and an end date (DateRangeFields, or DateRange with presets).',
  answer: 'The date as YYYY-MM-DD, or "" when none is picked.',
  width: 'compact',
  llm: true,
};
