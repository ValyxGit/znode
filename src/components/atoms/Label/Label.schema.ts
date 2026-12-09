import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const LabelPropsSchema = displayProps({
  label: Type.String({ minLength: 1 }),
  description: Type.Optional(Type.String()),
});

export type LabelProps = Static<typeof LabelPropsSchema>;

export const labelMeta: ComponentMeta = {
  description: 'A short heading with optional helper text, for a group of fields.',
  whenToUse: 'Naming a section inside a card. Fields show their own label; use this only above a group.',
  llm: false,
};
