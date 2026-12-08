import { Type } from '@sinclair/typebox';
import { IsoDateString, OptionalString } from '../typebox-helpers';

export const ListPresetOptionSchema = Type.Object(
  {
    kind: Type.Literal('preset'),
    id: Type.String(),
    label: Type.String(),
    description: OptionalString,
    value: Type.String(),
  },
  { additionalProperties: false },
);

export const DateRangePanelSchema = Type.Object(
  {
    startLabel: OptionalString,
    endLabel: OptionalString,
    initialStart: Type.Optional(IsoDateString),
    initialEnd: Type.Optional(IsoDateString),
    min: Type.Optional(IsoDateString),
    max: Type.Optional(IsoDateString),
  },
  { additionalProperties: false },
);

export const ListExpandableOptionSchema = Type.Object(
  {
    kind: Type.Literal('expandable'),
    id: Type.String(),
    label: Type.String(),
    panel: Type.Union([Type.Literal('dateRange'), Type.Literal('custom')]),
    dateRange: Type.Optional(DateRangePanelSchema),
  },
  { additionalProperties: false },
);

export const ListOtherOptionSchema = Type.Object(
  {
    label: OptionalString,
    placeholder: OptionalString,
  },
  { additionalProperties: false },
);

export const ChoiceOptionSpecSchema = Type.Union([ListPresetOptionSchema, ListExpandableOptionSchema]);

export const DateRangePresetSchema = Type.Object(
  {
    id: Type.String(),
    label: Type.String(),
    start: IsoDateString,
    end: IsoDateString,
    description: OptionalString,
  },
  { additionalProperties: false },
);

export const SelectableItemSchema = Type.Object(
  {
    id: Type.String(),
    label: Type.String(),
    description: OptionalString,
  },
  { additionalProperties: false },
);

export const ItemGroupSchema = Type.Object(
  {
    id: Type.String(),
    label: Type.String(),
    itemIds: Type.Array(Type.String()),
  },
  { additionalProperties: false },
);

export const TabSpecSchema = Type.Object(
  {
    id: Type.String(),
    label: Type.String(),
  },
  { additionalProperties: false },
);

export const SerializableChoiceItemSchema = Type.Union([
  Type.Object({
    kind: Type.Literal('preset'),
    id: Type.String(),
    shortcut: Type.Optional(Type.Union([Type.Number(), Type.String()])),
    label: Type.String(),
    description: Type.Optional(Type.String()),
    value: Type.String(),
  }),
  Type.Object({
    kind: Type.Literal('expandable'),
    id: Type.String(),
    shortcut: Type.Optional(Type.Union([Type.Number(), Type.String()])),
    label: Type.String(),
    panel: Type.Literal('dateRange'),
    dateRange: Type.Optional(DateRangePanelSchema),
  }),
  Type.Object({
    kind: Type.Literal('text'),
    id: Type.String(),
    shortcut: Type.Optional(Type.Union([Type.Number(), Type.String()])),
    label: Type.String(),
    placeholder: Type.Optional(Type.String()),
    showDivider: Type.Optional(Type.Boolean()),
  }),
]);

export const SavedCredentialSchema = Type.Object(
  {
    id: Type.String(),
    label: Type.String(),
    username: Type.String(),
    password: Type.String(),
  },
  { additionalProperties: false },
);

export const FormFieldDraftSchema = Type.Object(
  {
    contactId: Type.String(),
    subject: Type.String(),
    message: Type.String(),
  },
  { additionalProperties: false },
);

export const FormFieldRecipientSchema = Type.Object(
  {
    id: Type.String(),
    label: Type.String(),
  },
  { additionalProperties: false },
);
