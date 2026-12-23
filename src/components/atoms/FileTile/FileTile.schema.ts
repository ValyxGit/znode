import { Type, type Static } from '@sinclair/typebox';
import { displayProps, hostSupplied, type ComponentMeta } from '@/contract';

export const FileTilePropsSchema = displayProps({
  name: Type.String({ minLength: 1, description: 'File name, e.g. "project-data.csv".' }),
  details: Type.Optional(Type.String({ description: 'Muted text beside the name, e.g. "482 KB | 1,208 rows".' })),
  appearance: Type.Optional(
    Type.Union([Type.Literal('tile'), Type.Literal('chip')], {
      description:
        '"tile" (default): a 320px card with an icon and the details under the name. "chip": one compact line.',
    }),
  ),
  downloadUrl: Type.Optional(
    Type.String({ ...hostSupplied, description: 'Adds a download button. Filled by the host.' }),
  ),
});

export type FileTileProps = Static<typeof FileTilePropsSchema>;

export const fileTileMeta: ComponentMeta = {
  description: 'A file: icon, name and a short detail such as a record count, with an optional download.',
  whenToUse: 'Used by FileAttachment, FileUpload and EmailDraft. The model writes FileAttachment.',
  llm: false,
};
