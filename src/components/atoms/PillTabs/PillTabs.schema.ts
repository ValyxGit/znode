import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, type ComponentMeta } from '@/contract';

/** The active tab's `value`. */
export const PillTabsValueSchema = Type.String();

export const PillTabsPropsSchema = fieldProps(PillTabsValueSchema, {
  options: Type.Array(OptionSchema, { minItems: 2, maxItems: 6 }),
});

export type PillTabsProps = Static<typeof PillTabsPropsSchema>;

export const pillTabsMeta: ComponentMeta = {
  description: 'A row of pill tabs; the value is the active tab. Defaults to the first enabled tab.',
  whenToUse: 'Switching between a few views inside a component. Used by MultiSelect.',
  llm: false,
};
