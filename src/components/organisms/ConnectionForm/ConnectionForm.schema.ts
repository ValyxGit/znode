import { Type, type Static } from '@sinclair/typebox';
import { OptionSchema, choiceFieldProps, hostSupplied, sensitive, type ComponentMeta } from '@/contract';

export const ConnectionFormValueSchema = Type.Union([
  Type.Object(
    {
      method: Type.Literal('saved', { description: 'The user picked a saved login.' }),
      credential: Type.String({ description: 'The chosen `credentialOptions` value.' }),
    },
    { additionalProperties: false },
  ),
  Type.Object(
    {
      method: Type.Literal('new', { description: 'The user typed a new login.' }),
      username: Type.String({ description: 'The username the user typed.' }),
      password: Type.String({ ...sensitive, description: 'Never forwarded to the model.' }),
      saveAs: Type.Optional(
        Type.String({
          description:
            'Name to save the credential under. Present once the user ticks "Save this credential" (empty until they type one); absent when not saving.',
        }),
      ),
    },
    { additionalProperties: false },
  ),
]);

export const ConnectionFormPropsSchema = choiceFieldProps(ConnectionFormValueSchema, {
  credentialOptions: Type.Optional(
    Type.Array(OptionSchema, {
      ...hostSupplied,
      description: 'Saved credentials. Filled by the host; the model never sees them.',
    }),
  ),
  allowSave: Type.Optional(Type.Boolean({ description: 'Offer to save newly entered credentials.' })),
  newLabel: Type.Optional(
    Type.String({ description: 'Row that opens the sign-in form. Default "Enter new credentials".' }),
  ),
  providerName: Type.Optional(
    Type.String({ description: 'Where the user signs in, e.g. "GST portal". Used in the sign-in heading.' }),
  ),
  providerLogoUrl: Type.Optional(
    Type.String({ ...hostSupplied, description: "The provider's mark, shown in a tile beside the sign-in heading." }),
  ),
  signInLabel: Type.Optional(
    Type.String({ description: 'Heading of the sign-in form. Default "Sign in to <providerName>", or "Sign in".' }),
  ),
  signInDescription: Type.Optional(Type.String({ description: 'Muted line under the sign-in heading.' })),
  showShortcuts: Type.Optional(Type.Boolean({ description: 'Number keys pick a row. Default true.' })),
});

export type ConnectionFormProps = Static<typeof ConnectionFormPropsSchema>;
export type ConnectionFormValue = Static<typeof ConnectionFormValueSchema>;

export const connectionFormMeta: ComponentMeta = {
  description:
    'Pick a saved login for a portal or bank, or open a sign-in form for a new username and password (shown/hidden), optionally saving it under a name.',
  whenToUse:
    "The agent needs credentials to sign in somewhere on the user's behalf, e.g. the GST portal or a bank. The host fills the saved credentials.",
  whenNotToUse:
    'Not for a one-time code a portal sends (VerificationCode). Never ask for a password with Input or Textarea.',
  answer:
    '`{ "method": "saved", "credential" }` when the user picks a saved login, or `{ "method": "new", "username", "password", "saveAs"? }` for a new one. The password never reaches you.',
  llm: true,
};
