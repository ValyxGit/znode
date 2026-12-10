import { Type, type Static } from '@sinclair/typebox';
import { fieldProps, type ComponentMeta } from '@/contract';

export const RecipientSchema = Type.Object(
  {
    value: Type.String({ minLength: 1, description: 'Stored in the answer when this recipient is kept.' }),
    label: Type.String({ description: 'Name, e.g. "Juniper Studio".' }),
    email: Type.Optional(Type.String({ description: 'Address the message goes to, shown under the name.' })),
    group: Type.Optional(Type.String({ description: 'e.g. "Design".' })),
    status: Type.Optional(Type.String({ description: 'e.g. "Ready" or "Missing email". Filterable.' })),
  },
  { additionalProperties: false },
);

export const RecipientReviewValueSchema = Type.Array(Type.String(), { description: 'The recipients kept.' });

export const RecipientReviewPropsSchema = fieldProps(RecipientReviewValueSchema, {
  options: Type.Array(RecipientSchema, { minItems: 1, description: 'The recipients to review, one row each.' }),
  allowSearch: Type.Optional(Type.Boolean({ description: 'Search by name, address or group. Default true.' })),
  searchPlaceholder: Type.Optional(Type.String({ description: 'Default "Search recipients".' })),
  allStatusesLabel: Type.Optional(
    Type.String({ description: 'Status filter when nothing is filtered out. Default "All statuses".' }),
  ),
  countLabel: Type.Optional(
    Type.String({ description: 'Count beside the heading; "{count}" is replaced. Default "{count} selected".' }),
  ),
  columnLabels: Type.Optional(
    Type.Object(
      {
        recipient: Type.Optional(Type.String({ description: 'Default "Recipient".' })),
        group: Type.Optional(Type.String({ description: 'Default "Group".' })),
        status: Type.Optional(Type.String({ description: 'Default "Status".' })),
      },
      { additionalProperties: false, description: 'Column headings. Default Recipient, Group, Status.' },
    ),
  ),
});

export type RecipientReviewProps = Static<typeof RecipientReviewPropsSchema>;
export type Recipient = Static<typeof RecipientSchema>;

export const recipientReviewMeta: ComponentMeta = {
  description:
    'A table of recipients with checkboxes, search and a status filter, to confirm who an action will reach.',
  whenToUse:
    'Before sending to many people: the user checks the list and unticks anyone to leave out. For a short list without details, use CheckboxList.',
  whenNotToUse:
    'Not for typing addresses (RecipientInput). Not for a short list without emails or statuses (CheckboxList).',
  answer: 'The `value`s of the recipients the user kept.',
  llm: true,
};
