import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';
import { cardIconNames } from '@/lib/icons';

export const CardIconNameSchema = Type.Union(
  cardIconNames.map((name) => Type.Literal(name)),
  { description: 'One of the icons a card can name.' },
);

export const CardIconPropsSchema = displayProps({
  icon: CardIconNameSchema,
  label: Type.Optional(Type.String({ description: 'Accessible name. Without it the icon is decorative.' })),
});

export type CardIconProps = Static<typeof CardIconPropsSchema>;

export const cardIconMeta: ComponentMeta = {
  description: 'A small framed icon, as shown beside a card heading.',
  whenToUse: 'Used by ChatCardHeader, FileUpload and EmailDraft.',
  llm: false,
};
