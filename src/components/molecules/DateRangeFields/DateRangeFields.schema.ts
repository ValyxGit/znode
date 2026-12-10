import { Type, type Static } from '@sinclair/typebox';
import { IsoDateString, fieldProps, type ComponentMeta } from '@/contract';

const DateOrBlank = Type.Union([IsoDateString, Type.Literal('')], {
  description: 'YYYY-MM-DD, or "" while not chosen.',
});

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
    'A start and an end date the user enters, e.g. the period a reconciliation covers. One DateRangeFields asks for both dates, even when the workflow takes them as two inputs (such as `periodFrom` and `periodTo`).',
  whenNotToUse:
    'Not as two DateFields or two Inputs. Not when you can offer preset periods such as "Q1 FY27" (DateRange). Not for one date (DateField).',
  answer: '`{ "start", "end" }` as YYYY-MM-DD; "" for a date not entered yet. The end is never before the start.',
  llm: true,
};
