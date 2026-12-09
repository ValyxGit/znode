import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, fieldProps, hostSupplied, sensitive, type ComponentMeta } from '@/contract';

export const ConnectionFormValueSchema = Type.Union([
  Type.Object(
    {
      method: Type.Literal('saved'),
      credential: Type.String({ description: 'The chosen `credentialOptions` value.' }),
    },
    { additionalProperties: false },
  ),
  Type.Object(
    {
      method: Type.Literal('new'),
      username: Type.String(),
      password: Type.String({ ...sensitive, description: 'Never forwarded to the model.' }),
      saveAs: Type.Optional(Type.String({ description: 'Name to save the credential under; absent when not saving.' })),
    },
    { additionalProperties: false },
  ),
]);

export const ConnectionFormPropsSchema = fieldProps(ConnectionFormValueSchema, {
  credentialOptions: Type.Optional(
    Type.Array(OptionSchema, {
      ...hostSupplied,
      description: 'Saved credentials. Filled by the host; the model never sees them.',
    }),
  ),
  allowSave: Type.Optional(Type.Boolean({ description: 'Offer to save newly entered credentials.' })),
  newLabel: Type.Optional(Type.String({ description: 'Default "Enter new credentials".' })),
  showShortcuts: Type.Optional(Type.Boolean({ description: 'Number keys pick a row. Default true.' })),
});

export type ConnectionFormProps = Static<typeof ConnectionFormPropsSchema>;
export type ConnectionFormValue = Static<typeof ConnectionFormValueSchema>;

export const connectionFormMeta: ComponentMeta = {
  description:
    'Pick a saved login for a portal or bank, or enter a new username and password (shown/hidden), optionally saving it.',
  whenToUse:
    "The agent needs credentials to sign in somewhere on the user's behalf, e.g. the GST portal or a bank. The host fills the saved credentials.",
  llm: true,
};
