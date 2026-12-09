import { Type, type Static } from '@sinclair/typebox';
import { actionProps, type ComponentMeta } from '@/contract';

/** Sent when the button is pressed. Defaults to the label. */
export const ButtonValueSchema = Type.String();

export const ButtonPropsSchema = actionProps(ButtonValueSchema, {
  variant: Type.Optional(
    Type.Union(
      [
        Type.Literal('primary'),
        Type.Literal('secondary'),
        Type.Literal('ghost'),
        Type.Literal('destructive'),
        Type.Literal('link'),
      ],
      { description: 'Default "secondary". Use "primary" at most once per card.' },
    ),
  ),
  size: Type.Optional(Type.Union([Type.Literal('sm'), Type.Literal('default'), Type.Literal('lg')])),
});

export type ButtonProps = Static<typeof ButtonPropsSchema>;

export const buttonMeta: ComponentMeta = {
  description: 'A button that answers with a fixed value when pressed.',
  whenToUse:
    'A one-click answer inside a card, such as "Approve" or "Skip this step". To choose between several answers use SingleSelect.',
  llm: true,
};
