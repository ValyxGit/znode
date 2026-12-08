import { Type } from '@sinclair/typebox';

export const InteractionBlockSpecSchema = Type.Recursive((Self) =>
  Type.Object(
    {
      blockId: Type.String(),
      component: Type.String(),
      props: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
      awaitUser: Type.Optional(Type.Boolean()),
      outputEvents: Type.Optional(Type.Array(Type.String())),
      outputs: Type.Optional(Type.Array(Type.String())),
      children: Type.Optional(Type.Array(Self)),
    },
    { additionalProperties: false },
  ),
);

export const InteractionCardSpecSchema = Type.Object(
  {
    cardId: Type.String(),
    turnId: Type.Optional(Type.String()),
    header: Type.Optional(
      Type.Object({
        title: Type.Optional(Type.String()),
        description: Type.Optional(Type.String()),
      }),
    ),
    children: Type.Array(InteractionBlockSpecSchema),
    submit: Type.Optional(
      Type.Object({
        blockId: Type.String(),
        label: Type.String(),
        variant: Type.Optional(Type.Union([Type.Literal('primary'), Type.Literal('secondary')])),
        disabledUntilDirty: Type.Optional(Type.Boolean()),
      }),
    ),
  },
  { additionalProperties: false },
);
