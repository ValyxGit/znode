import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const FileDropTargetPropsSchema = displayProps({
  label: Type.String({ minLength: 1 }),
  description: Type.Optional(Type.String()),
});

export type FileDropTargetProps = Static<typeof FileDropTargetPropsSchema>;

export const fileDropTargetMeta: ComponentMeta = {
  description: 'The upload icon and text of a file drop area.',
  whenToUse: 'Used inside FileUpload. To ask for files, use FileUpload.',
  llm: false,
};
