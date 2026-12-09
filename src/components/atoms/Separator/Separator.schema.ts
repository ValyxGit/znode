import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const SeparatorPropsSchema = displayProps({
  orientation: Type.Optional(
    Type.Union([Type.Literal('horizontal'), Type.Literal('vertical')], { description: 'Default "horizontal".' }),
  ),
});

export type SeparatorProps = Static<typeof SeparatorPropsSchema>;

export const separatorMeta: ComponentMeta = {
  description: 'A thin divider line.',
  whenToUse: 'Separating groups of fields inside a card.',
  llm: false,
};
