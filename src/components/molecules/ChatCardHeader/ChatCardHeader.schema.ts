import { Type, type Static } from '@sinclair/typebox';
import { CardIconNameSchema } from '@/components/atoms/CardIcon';
import { displayProps, type ComponentMeta } from '@/contract';

export const ChatCardHeaderPropsSchema = displayProps({
  label: Type.String({ minLength: 1, description: 'The card heading.' }),
  description: Type.Optional(Type.String()),
  icon: Type.Optional(CardIconNameSchema),
});

export type ChatCardHeaderProps = Static<typeof ChatCardHeaderPropsSchema>;

export const chatCardHeaderMeta: ComponentMeta = {
  description: 'A card heading with an optional icon and helper text.',
  whenToUse: 'The host renders it at the top of a card. Fields show their own label below it.',
  llm: false,
};
