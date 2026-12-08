/**
 * JSON Schema for molecule *LlmPropsSchema (mirrors TypeBox where LLM-facing).
 */

const isoDate = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: 'ISO calendar date YYYY-MM-DD' };

const multiSelectOption = {
  type: 'object',
  required: ['id', 'label'],
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    label: { type: 'string' },
    disabled: { type: 'boolean' },
  },
};

/** @type {Record<string, object>} */
export const moleculeLlmPropsSchemas = {
  BlockPrompt: {
    type: 'object',
    required: ['title'],
    additionalProperties: false,
    properties: {
      title: { type: 'string', description: 'Section title above wrapped content.' },
    },
  },
  DateRangeFields: {
    type: 'object',
    required: ['start', 'end'],
    additionalProperties: false,
    properties: {
      start: isoDate,
      end: isoDate,
      startLabel: { type: 'string' },
      endLabel: { type: 'string' },
      min: isoDate,
      max: isoDate,
      startId: { type: 'string' },
      endId: { type: 'string' },
    },
  },
  ScopedSearchCheckboxList: {
    type: 'object',
    required: ['searchValue', 'options', 'selectedIds'],
    additionalProperties: false,
    properties: {
      searchValue: { type: 'string' },
      searchPlaceholder: { type: 'string' },
      searchLabel: { type: 'string' },
      options: { type: 'array', items: multiSelectOption },
      selectedIds: { type: 'array', items: { type: 'string' } },
      emptyMessage: { type: 'string' },
    },
  },
  ChoiceOptionsList: {
    type: 'object',
    description:
      'Host-composed rows (presets, expandable panels, text). Prefer ChoiceList organism in InteractionCardSpec JSON.',
    additionalProperties: false,
    properties: {},
  },
  ChoiceOptionRow: {
    type: 'object',
    description: 'Single row inside ChoiceOptionsList; composed by host or ChoiceList organism.',
    additionalProperties: false,
    properties: {},
  },
  ChoiceOptionTextRow: {
    type: 'object',
    description: 'Numbered “Other” text row inside ChoiceOptionsList.',
    additionalProperties: false,
    properties: {},
  },
};
