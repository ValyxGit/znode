import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, type ComponentMeta } from '@/contract';

/** The chosen option's `value`. */
export const RadioGroupValueSchema = Type.String();

export const RadioGroupPropsSchema = choiceFieldProps(RadioGroupValueSchema, {
  options: Type.Array(OptionSchema, { minItems: 2, description: 'Two or more choices, in the order shown.' }),
});

export type RadioGroupProps = Static<typeof RadioGroupPropsSchema>;

export const radioGroupMeta: ComponentMeta = {
  description: 'A compact vertical list of radio buttons; the user picks one.',
  whenToUse:
    'One answer from a few options inside a form with other fields. For the main question of a card use SingleSelect.',
  whenNotToUse: 'Not for the main question of a card (SingleSelect). Not for more than about five options (Select).',
  answer: "The chosen option's `value`.",
  llm: true,
};
