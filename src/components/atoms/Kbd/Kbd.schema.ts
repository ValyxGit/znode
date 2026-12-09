import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const KbdPropsSchema = displayProps({
  label: Type.String({ minLength: 1, description: 'The key, e.g. "Enter" or "1".' }),
});

export type KbdProps = Static<typeof KbdPropsSchema>;

export const kbdMeta: ComponentMeta = {
  description: 'A keyboard key cap.',
  whenToUse: 'Showing a keyboard shortcut. Option lists add their own number shortcuts.',
  llm: false,
};
