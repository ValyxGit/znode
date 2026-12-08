import { Type, type Static } from '@sinclair/typebox';
import { OptionalBoolean, OptionalString, UnknownFunctionSchema } from '@/chat-session/protocol/typebox-helpers';

export const FileSlotSchema = Type.Object({
  id: Type.String(),
  label: Type.String(),
});

export const FileSourcePickerLlmPropsSchema = Type.Object({
  title: Type.String(),
  slots: Type.Array(FileSlotSchema),
  activeSlotId: Type.Optional(Type.String()),
  accept: OptionalString,
  replaceMode: Type.Optional(Type.Boolean({ default: false })),
  uploading: Type.Optional(Type.Boolean({ default: false })),
  errorMessage: OptionalString,
  stagedName: OptionalString,
});

export const FileSourcePickerPropsSchema = Type.Intersect([
  FileSourcePickerLlmPropsSchema,
  Type.Object({
    onSelectFiles: Type.Unsafe<(files: FileList) => void>({ type: 'function' }),
    onAnswer: Type.Unsafe<() => void>({ type: 'function' }),
    onDirtyChange: Type.Optional(Type.Unsafe<() => void>({ type: 'function' })),
    onRemove: Type.Optional(Type.Unsafe<() => void>({ type: 'function' })),
  }),
]);

export type FileSourcePickerLlmProps = Static<typeof FileSourcePickerLlmPropsSchema>;
export type FileSourcePickerProps = Static<typeof FileSourcePickerPropsSchema>;
