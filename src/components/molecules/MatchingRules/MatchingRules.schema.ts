import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, hostSupplied, type ComponentMeta } from '@/contract';

export const MatchingRuleSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Identifies the rule, e.g. "rule-1". Keys `coverage`.' }),
    enabled: Type.Boolean({ description: 'Whether the rule is used. Rules are tried in order, from the top.' }),
    left: Type.String({ description: 'The `value` of the chosen `leftOptions` column. Empty until one is chosen.' }),
    right: Type.String({ description: 'The `value` of the chosen `rightOptions` column. Empty until one is chosen.' }),
  },
  { additionalProperties: false },
);

/** Every rule, in the order they are tried. */
export const MatchingRulesValueSchema = Type.Array(MatchingRuleSchema, { maxItems: 20 });

export const MatchingRulesPropsSchema = fieldProps(MatchingRulesValueSchema, {
  leftLabel: Type.String({
    minLength: 1,
    description: 'Heading of the first column picker, e.g. "Your reference column".',
  }),
  rightLabel: Type.String({
    minLength: 1,
    description: 'Heading of the second column picker, e.g. "Customer’s reference column".',
  }),
  leftOptions: Type.Array(OptionSchema, {
    minItems: 1,
    maxItems: 100,
    description: 'Columns of the first source the user can pick, e.g. "Document Number".',
  }),
  rightOptions: Type.Array(OptionSchema, {
    minItems: 1,
    maxItems: 100,
    description: 'Columns of the second source the user can pick, e.g. "Reference".',
  }),
  placeholder: Type.Optional(
    Type.String({ description: 'Shown in a picker with no column. Default "Select a column".' }),
  ),
  ruleLabel: Type.Optional(
    Type.String({ minLength: 1, description: 'Numbered rule heading. Default "Rule" ("Rule 1").' }),
  ),
  addLabel: Type.Optional(Type.String({ minLength: 1, description: 'Default "Add rule".' })),
  maxItems: Type.Optional(Type.Integer({ minimum: 1, maximum: 20, description: 'Most rules allowed. Default 10.' })),
  activeLabel: Type.Optional(Type.String({ description: 'Read-only status of an enabled rule. Default "Active".' })),
  inactiveLabel: Type.Optional(
    Type.String({ description: 'Read-only status of a disabled rule. Default "Inactive".' }),
  ),
  coverage: Type.Optional(
    Type.Record(Type.String(), Type.String(), {
      ...hostSupplied,
      description:
        'Muted line under each rule, by rule `value`, e.g. "Coverage · 0 of 318 your rows". The host recomputes it after each change.',
    }),
  ),
  summary: Type.Optional(
    Type.String({
      ...hostSupplied,
      description: 'Line with an info icon under the rules, e.g. how many rows the active rules link.',
    }),
  ),
});

export type MatchingRule = Static<typeof MatchingRuleSchema>;
export type MatchingRulesValue = Static<typeof MatchingRulesValueSchema>;
export type MatchingRulesProps = Static<typeof MatchingRulesPropsSchema>;

export const matchingRulesMeta: ComponentMeta = {
  description:
    'An ordered list of matching rules, each pairing a column from one source with a column from another. The user adds, deletes, switches off and reorders rules.',
  whenToUse:
    'Choosing how rows of two ledgers or files are linked, e.g. your document number against the customer’s reference, tried in order. For one pair of columns use two Selects.',
  whenNotToUse: 'Not for one pair of columns (two Selects).',
  answer:
    'The rules in order, each `{ "value", "enabled", "left", "right" }`, where `left` and `right` are the chosen column `value`s. Rules are tried from the top.',
  llm: true,
};
