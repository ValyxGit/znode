/**
 * JSON Schema for organism *LlmPropsSchema (mirrors TypeBox in src/chat-session).
 * Source of truth for chat-llm-metadata.json / chat-llm-blocks-metadata.json propsSchema.
 */

const isoDate = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: 'ISO calendar date YYYY-MM-DD' };

const listOtherOption = {
  type: 'object',
  additionalProperties: false,
  properties: {
    label: { type: 'string' },
    placeholder: { type: 'string' },
  },
};

const dateRangePanel = {
  type: 'object',
  additionalProperties: false,
  properties: {
    startLabel: { type: 'string' },
    endLabel: { type: 'string' },
    initialStart: isoDate,
    initialEnd: isoDate,
    min: isoDate,
    max: isoDate,
  },
};

const choiceOptionPreset = {
  type: 'object',
  required: ['kind', 'id', 'label', 'value'],
  additionalProperties: false,
  properties: {
    kind: { const: 'preset' },
    id: { type: 'string' },
    label: { type: 'string' },
    description: { type: 'string' },
    value: { type: 'string', description: 'Answer string emitted on onAnswer when this row is chosen.' },
  },
};

const choiceOptionExpandable = {
  type: 'object',
  required: ['kind', 'id', 'label', 'panel'],
  additionalProperties: false,
  properties: {
    kind: { const: 'expandable' },
    id: { type: 'string' },
    label: { type: 'string' },
    panel: { type: 'string', enum: ['dateRange', 'custom'] },
    dateRange: dateRangePanel,
  },
};

const tabSpec = {
  type: 'object',
  required: ['id', 'label'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
  },
};

const selectableItem = {
  type: 'object',
  required: ['id', 'label'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
    description: { type: 'string' },
  },
};

const itemGroup = {
  type: 'object',
  required: ['id', 'label', 'itemIds'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
    itemIds: { type: 'array', items: { type: 'string' } },
  },
};

const dateRangePreset = {
  type: 'object',
  required: ['id', 'label', 'start', 'end'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
    start: isoDate,
    end: isoDate,
    description: { type: 'string' },
  },
};

const fileSlot = {
  type: 'object',
  required: ['id', 'label'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
  },
};

const savedCredential = {
  type: 'object',
  required: ['id', 'label', 'username', 'password'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
    username: { type: 'string' },
    password: { type: 'string' },
  },
};

const formFieldDraft = {
  type: 'object',
  required: ['contactId', 'subject', 'message'],
  additionalProperties: false,
  properties: {
    contactId: { type: 'string', description: 'Selected recipient id from recipients[].' },
    subject: { type: 'string' },
    message: { type: 'string' },
  },
};

const formFieldRecipient = {
  type: 'object',
  required: ['id', 'label'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
  },
};

/** @type {Record<string, object>} */
export const blockLlmPropsSchemas = {
  ChoiceList: {
    type: 'object',
    required: ['title', 'options'],
    additionalProperties: false,
    properties: {
      title: { type: 'string', description: 'Prompt above the numbered options.' },
      options: {
        type: 'array',
        minItems: 1,
        items: { oneOf: [choiceOptionPreset, choiceOptionExpandable] },
        description: 'Preset rows (one tap) or expandable rows (e.g. custom date range panel).',
      },
      other: {
        ...listOtherOption,
        description: 'Optional numbered “Other” row with free-text input.',
      },
    },
  },
  TabbedMultiSelect: {
    type: 'object',
    required: ['tabs', 'items'],
    additionalProperties: false,
    properties: {
      title: { type: 'string' },
      tabs: {
        type: 'array',
        minItems: 1,
        items: tabSpec,
        description: 'Tab bar (e.g. Items vs Groups).',
      },
      items: {
        type: 'array',
        items: selectableItem,
        description: 'Searchable checkbox rows on the items tab.',
      },
      groups: {
        type: 'array',
        items: itemGroup,
        description: 'Optional group definitions when a Groups tab is used.',
      },
      submitVariant: {
        type: 'string',
        enum: ['inline', 'masterCard'],
        default: 'masterCard',
        description: 'Use masterCard inside InteractionCardSpec; inline only for Storybook.',
      },
      searchPlaceholder: { type: 'string' },
      allOptionLabel: { type: 'string', description: 'Label for select-all row.' },
      otherOptionLabel: { type: 'string', description: 'Label for free-text other row.' },
    },
  },
  DateRangePicker: {
    type: 'object',
    required: ['title', 'presets'],
    additionalProperties: false,
    properties: {
      title: { type: 'string' },
      presets: {
        type: 'array',
        minItems: 1,
        items: dateRangePreset,
        description: 'Numbered preset periods.',
      },
      allowCustomRange: { type: 'boolean', default: true },
      customRange: {
        ...dateRangePanel,
        description: 'Labels and bounds for expandable custom range row.',
      },
      other: listOtherOption,
      showShortcuts: { type: 'boolean', description: 'Show 1–9 keyboard shortcuts on rows.' },
    },
  },
  FileSourcePicker: {
    type: 'object',
    required: ['title', 'slots'],
    additionalProperties: false,
    properties: {
      title: { type: 'string' },
      slots: {
        type: 'array',
        minItems: 1,
        items: fileSlot,
        description: 'Named upload targets (one file per slot).',
      },
      activeSlotId: { type: 'string' },
      accept: { type: 'string', description: 'HTML file input accept string (e.g. .pdf,.csv).' },
      replaceMode: { type: 'boolean', default: false },
      uploading: { type: 'boolean', default: false, description: 'Host sets while upload runs.' },
      errorMessage: { type: 'string' },
      stagedName: { type: 'string', description: 'Host sets filename after user picks a file.' },
    },
  },
  ConnectionForm: {
    type: 'object',
    additionalProperties: false,
    properties: {
      period: { type: 'string', description: 'Context label shown near connect UI (e.g. reporting period).' },
      embedded: { type: 'boolean', default: false },
      portalSelected: { type: 'boolean', default: false },
      disabled: { type: 'boolean', default: false },
      savedAccounts: {
        type: 'array',
        items: savedCredential,
        description: 'Usually host-hydrated; optional when LLM seeds demo accounts.',
      },
      preferredCredentialLabel: { type: 'string' },
    },
  },
  StructuredForm: {
    type: 'object',
    required: ['draft', 'recipients'],
    additionalProperties: false,
    properties: {
      title: { type: 'string' },
      draft: formFieldDraft,
      recipients: {
        type: 'array',
        minItems: 1,
        items: formFieldRecipient,
      },
      sendLabel: { type: 'string', default: 'Send' },
      footerHint: { type: 'string' },
      canSend: { type: 'boolean', description: 'Host may gate send until valid.' },
    },
  },
  QuestionFrame: {
    type: 'object',
    additionalProperties: false,
    properties: {
      label: { type: 'string', default: 'Guided input', description: 'Accessible name for the wrapped block.' },
      className: { type: 'string' },
    },
  },
};

/** Pattern ids that ship block organisms in the slim LLM bundle. */
export const blockPatternIds = ['singleSelectList', 'multiSelectScope', 'dateRange', 'fileAndSource', 'structuredEdit'];
