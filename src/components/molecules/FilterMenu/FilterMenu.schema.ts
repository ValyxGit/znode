import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, type ComponentMeta } from '@/contract';

export const FilterMenuValueSchema = Type.Array(Type.String(), {
  description: 'The applied choices. Starts with every option.',
});

export const FilterMenuPropsSchema = fieldProps(FilterMenuValueSchema, {
  label: Type.String({ minLength: 1, description: 'What is filtered, e.g. "Status". Names the trigger.' }),
  options: Type.Array(OptionSchema, { minItems: 1, description: 'The values the user can keep, e.g. each status.' }),
  trigger: Type.Optional(
    Type.Union([Type.Literal('button'), Type.Literal('icon')], {
      description:
        '"button" (default): a bordered button showing the current choice, e.g. "All statuses". "icon": a small funnel, e.g. beside a column heading.',
    }),
  ),
  allLabel: Type.Optional(
    Type.String({ description: 'Select-all row, and the button text when everything is chosen. Default "All".' }),
  ),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Default "Search".' })),
  allowSearch: Type.Optional(Type.Boolean({ description: 'Search box above the options. Default true.' })),
  applyLabel: Type.Optional(Type.String({ description: 'Default "Apply".' })),
});

export type FilterMenuProps = Static<typeof FilterMenuPropsSchema>;

export const filterMenuMeta: ComponentMeta = {
  description:
    'A filter in a popover: tick the values to keep, then Apply. Ticking only stages the choice; Apply sends it.',
  whenToUse: 'A filter on its own, above something you show, e.g. narrowing a list of invoices by status.',
  whenNotToUse:
    'Not next to a ResultsTable or RecipientReview: they have their own filters. Not for asking which items to include (CheckboxList).',
  answer: 'The `value`s the user kept, sent when they press Apply. It starts with every option.',
  llm: true,
};
