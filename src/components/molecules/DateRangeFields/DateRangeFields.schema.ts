import { Type, type Static } from '@sinclair/typebox';
import { IsoDateString, fieldProps, type ComponentMeta } from '@/contract';

const DateOrBlank = Type.Union([IsoDateString, Type.Literal('')]);

/** Both dates as YYYY-MM-DD; "" while a date is not chosen. */
export const DateRangeFieldsValueSchema = Type.Object(
  { start: DateOrBlank, end: DateOrBlank },
  { additionalProperties: false },
);

export const DateRangeFieldsPropsSchema = fieldProps(DateRangeFieldsValueSchema, {
  startLabel: Type.Optional(Type.String({ description: 'Default "Start date".' })),
  endLabel: Type.Optional(Type.String({ description: 'Default "End date".' })),
  min: Type.Optional(IsoDateString),
  max: Type.Optional(IsoDateString),
});

export type DateRangeFieldsProps = Static<typeof DateRangeFieldsPropsSchema>;
export type DateRangeFieldsValue = Static<typeof DateRangeFieldsValueSchema>;

export const dateRangeFieldsMeta: ComponentMeta = {
  description: 'Two date fields side by side for a start and an end date. The end must not be before the start.',
  whenToUse:
    'A custom period inside a form. When the user should pick from preset periods (this quarter, last FY) use DateRange.',
  llm: true,
};
