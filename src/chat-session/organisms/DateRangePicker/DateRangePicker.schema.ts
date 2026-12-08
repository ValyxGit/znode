import { Type, type Static } from '@sinclair/typebox';
import {
  DateRangePresetSchema,
  DateRangePanelSchema,
  ListOtherOptionSchema,
} from '@/chat-session/protocol/schemas/common';
import { UnknownFunctionSchema, OptionalBoolean } from '@/chat-session/protocol/typebox-helpers';

export const DateRangePickerLlmPropsSchema = Type.Object({
  title: Type.String(),
  presets: Type.Array(DateRangePresetSchema),
  allowCustomRange: Type.Optional(Type.Boolean({ default: true })),
  customRange: Type.Optional(DateRangePanelSchema),
  other: Type.Optional(ListOtherOptionSchema),
  showShortcuts: OptionalBoolean,
});

export type DateRangePickerLlmProps = Static<typeof DateRangePickerLlmPropsSchema>;

export const DateRangePickerPropsSchema = Type.Intersect([
  DateRangePickerLlmPropsSchema,
  Type.Object({
    onAnswer: Type.Unsafe<(start: string, end: string) => void>({ type: 'function' }),
    onOther: Type.Optional(Type.Unsafe<(text: string) => void>({ type: 'function' })),
  }),
]);

export type DateRangePickerProps = Static<typeof DateRangePickerPropsSchema>;
