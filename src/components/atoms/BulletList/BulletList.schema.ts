import { Type, type Static } from '@sinclair/typebox';
import { displayProps, type ComponentMeta } from '@/contract';

export const BulletListPropsSchema = displayProps({
  label: Type.String({ minLength: 1, description: 'Title above the list, e.g. "What I found".' }),
  description: Type.Optional(
    Type.String({ description: 'Muted line under the title, e.g. "From the June 2026 bank statement".' }),
  ),
  items: Type.Array(Type.String({ minLength: 1 }), {
    minItems: 1,
    maxItems: 50,
    description:
      'The points, one plain sentence or phrase each, in the order shown, e.g. "3 invoices have no matching payment". Do not type bullets or numbers in the text.',
  }),
  appearance: Type.Optional(
    Type.Union([Type.Literal('bullet'), Type.Literal('numbered')], {
      description:
        '"bullet" (default): points in no particular order. "numbered": 1, 2, 3, when the order or the count matters or you refer to a point by its number.',
    }),
  ),
});

export type BulletListProps = Static<typeof BulletListPropsSchema>;

export const bulletListMeta: ComponentMeta = {
  description: 'A titled list of short points, with bullets or numbers.',
  whenToUse:
    'Showing points that are each one piece of text: findings, reasons, assumptions, things to check, what is missing. Set `appearance` to "numbered" for a ranking or for points you refer to by number.',
  whenNotToUse:
    'Not for label and value pairs such as "Customer: Acme" (ActivityDetails). Not for the steps of a workflow (StepList). Not for options the user picks from (SingleSelect, CheckboxList). Not for a list the user edits (ListEditor). Not for records with several columns (DataTable).',
  llm: true,
};
