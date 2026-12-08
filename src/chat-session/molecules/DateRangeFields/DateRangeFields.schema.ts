import { Type, type Static } from '@sinclair/typebox';
import { IsoDateString, OptionalString } from '@/chat-session/protocol/typebox-helpers';

export const DateRangeFieldsPropsSchema = Type.Object({
  start: IsoDateString,
  end: IsoDateString,
  onChange: Type.Unsafe<(range: { start: string; end: string }) => void>({ type: 'function' }),
  startLabel: OptionalString,
  endLabel: OptionalString,
  min: Type.Optional(IsoDateString),
  max: Type.Optional(IsoDateString),
  startId: OptionalString,
  endId: OptionalString,
});

export type DateRangeFieldsProps = Static<typeof DateRangeFieldsPropsSchema>;

export const DateRangeFieldsLlmPropsSchema = Type.Object({
  start: IsoDateString,
  end: IsoDateString,
  startLabel: OptionalString,
  endLabel: OptionalString,
  min: Type.Optional(IsoDateString),
  max: Type.Optional(IsoDateString),
  startId: OptionalString,
  endId: OptionalString,
});
export type DateRangeFieldsLlmProps = Static<typeof DateRangeFieldsLlmPropsSchema>;
