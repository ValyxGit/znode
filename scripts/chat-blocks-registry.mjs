/**
 * Source of truth for block + pattern metadata (written to schemas/chat-blocks-metadata.json).
 */

export const interaction = {
  lookupGuide: [
    '1. Read rules and decisionOrder; choose patterns[].id for the user job.',
    '2. Emit turn.interactionCard (InteractionCardSpec) — not a block component named ChatInteractionCard.',
    '3. Put each user-facing step in interactionCard.children[] using blocks[] component names.',
    '4. Use atoms[] only when decisionOrder ends with "Otherwise" / no block fits.',
    '5. Never emit molecules or znode-internal module paths.',
  ],
  rendering: {
    masterCard: {
      llmEmits: 'turn.interactionCard envelope only',
      hostPackage: 'valyx-react (zoolander)',
      hostComponent: 'ChatInteractionCard',
      schema: 'chat-interaction-card.schema.json',
    },
    interactiveComponents: {
      package: '@valyx/znode',
      moduleFederation: 'znode/ChatUI',
      registry: ['blocks', 'atoms'],
    },
  },
  layering: {
    organism: {
      llmEmits: false,
      implementedBy: 'valyx-react (zoolander)',
      hostComponent: 'ChatInteractionCard',
      role: 'Host mounts master card: InteractionCardSpec, change journal, card submit.',
    },
    block: {
      llmEmits: true,
      registry: 'chat-blocks-metadata.json#blocks',
      role: 'Default: one block per user question inside spec.children.',
    },
    atom: {
      llmEmits: true,
      registry: 'chat-atoms-metadata.json#atoms',
      role: 'Fallback when no block fits; atoms-only session shape.',
    },
    molecule: {
      llmEmits: false,
      role: 'Implementation only — never emit in JSON.',
    },
  },
  patterns: [
    {
      id: 'singleSelectList',
      summary:
        'User picks exactly one option from a short vertical list (numbered rows, optional expand panel, optional Other row).',
      cardinality: '1',
      emit: {
        preferBlocks: ['ChoiceBlock', 'DateRangeBlock'],
        avoid: ['CustomerScopeBlock', 'Checkbox multi-row for the same question'],
      },
      userEvents: ['select', 'other', 'submit'],
    },
    {
      id: 'multiSelectScope',
      summary: 'User picks zero or more customers or a segment; search, tabs, journal while editing.',
      cardinality: '0..n',
      emit: {
        preferBlocks: ['CustomerScopeBlock'],
        requiredProps: { submitVariant: 'masterCard' },
      },
      userEvents: ['change', 'answer', 'other'],
    },
    {
      id: 'multiSelectList',
      summary: 'Checkbox list without product scope chrome; flat many-of-many.',
      cardinality: '0..n',
      emit: {
        preferAtoms: ['Checkbox'],
        note: 'Prefer CustomerScopeBlock for reconciliation customers.',
      },
      userEvents: ['change'],
    },
    {
      id: 'singleSelectSearch',
      summary: 'User picks one option from a large searchable set.',
      cardinality: '1',
      emit: { preferAtoms: ['SelectCombobox', 'Combobox', 'Select'], avoid: ['ChoiceBlock'] },
      userEvents: ['change', 'select'],
    },
    {
      id: 'freeText',
      summary: 'User types a free-form string.',
      cardinality: '1 string',
      emit: { preferAtoms: ['Input', 'Textarea'] },
      userEvents: ['change', 'other'],
    },
    {
      id: 'dateRange',
      summary: 'User picks a reporting period (preset row or custom start/end).',
      cardinality: '1 range',
      emit: { preferBlocks: ['DateRangeBlock'] },
      userEvents: ['submit', 'other'],
    },
    {
      id: 'fileAndSource',
      summary: 'User uploads files or connects an external portal.',
      cardinality: 'files | connection',
      emit: { preferBlocks: ['FileUploadBlock', 'PortalConnectBlock'] },
      userEvents: ['confirm', 'files', 'connect', 'cancel'],
    },
    {
      id: 'structuredEdit',
      summary: 'User edits structured fields then commits (e.g. email).',
      cardinality: 'object',
      emit: { preferBlocks: ['EmailDraftBlock'] },
      userEvents: ['change', 'send'],
    },
    {
      id: 'confirm',
      summary: 'User confirms card after edits (master card submit).',
      cardinality: 'action',
      emit: { cardFields: ['spec.submit'], journal: true },
      userEvents: ['submit'],
    },
  ],
  dateEmissionGuide: [
    {
      userJob: 'Reconciliation period with presets, custom range, and Other',
      emit: 'DateRangeBlock',
      pattern: 'dateRange',
    },
    {
      userJob: 'TDS-guided period question (numbered choices)',
      emit: 'ChoiceBlock',
      pattern: 'singleSelectList',
      requiredProps: { question: 'period', title: '…' },
    },
    {
      userJob: 'Custom start/end without a fitting block',
      emit: 'DateField atoms (two rows) + Label atoms',
      pattern: 'atomsFallback',
    },
    {
      userJob: 'Full-page calendar grid',
      emit: 'Not in registry — use DateField or blocks above',
    },
  ],
  decisionOrder: [
    'Many customers/segments with search → multiSelectScope → CustomerScopeBlock',
    'One of a few labeled options with shortcuts → singleSelectList → ChoiceBlock or DateRangeBlock',
    'One of many searchable labels → singleSelectSearch → SelectCombobox / Combobox atoms',
    'Upload or portal → fileAndSource → FileUploadBlock / PortalConnectBlock',
    'Edit fields then send → structuredEdit → EmailDraftBlock',
    'Otherwise → compose atoms; use propsSchema.required from chat-llm-metadata.json',
  ],
};

/** @param {boolean} llm */
export function blockProp(name, opts) {
  const llmProvides = opts.llmProvides ?? false;
  return {
    name,
    type: opts.type ?? 'string',
    required: Boolean(opts.required),
    optional: !opts.required,
    llmProvides,
    hostProvides: opts.hostProvides ?? !llmProvides,
    ...(opts.enum ? { enum: opts.enum } : {}),
    ...(opts.default !== undefined ? { default: opts.default } : {}),
    ...(opts.jsonSchema ? { jsonSchema: opts.jsonSchema } : {}),
    description: opts.description ?? '',
  };
}

export const blocks = [
  {
    componentName: 'CustomerScopeBlock',
    aliases: ['CustomerQuestion'],
    layer: 'block',
    pattern: 'multiSelectScope',
    description: 'Multi-select scope (customers/segments, search, tabs). Not single-select ChoiceBlock.',
    whenToUse:
      'User must pick zero or more customers or a segment. Inside ChatInteractionCard always set submitVariant to masterCard.',
    props: [
      blockProp('submitVariant', {
        type: 'string',
        enum: ['inline', 'masterCard'],
        default: 'masterCard',
        required: true,
        llmProvides: true,
        description: 'Always masterCard inside ChatInteractionCard so journal + card submit handle commit.',
      }),
      blockProp('customers', {
        type: 'Customer[]',
        required: true,
        hostProvides: true,
        description: 'Host hydrates customer rows ({ id, name, buyerId, … }).',
      }),
      blockProp('segments', {
        type: 'Segment[]',
        hostProvides: true,
        description: 'Optional segment definitions for the Segments tab.',
      }),
    ],
    outputs: [
      { event: 'change', description: 'Journal while editing (masterCard mode).' },
      { event: 'answer', description: 'Final scope selection on commit.' },
      { event: 'other', description: 'Free-text Other customer/segment.' },
    ],
  },
  {
    componentName: 'ChoiceBlock',
    aliases: ['ChoiceQuestion'],
    layer: 'block',
    pattern: 'singleSelectList',
    description: 'Numbered single-select list for guided TDS questions.',
    whenToUse: 'One answer from a short list (period, source, etc.). Not for multi-customer scope.',
    props: [
      blockProp('question', {
        type: 'string',
        enum: ['period', 'customers', 'source', 'connection', 'upload'],
        required: true,
        llmProvides: true,
        description: 'Which question template to render.',
      }),
      blockProp('title', {
        type: 'string',
        required: true,
        llmProvides: true,
        description: 'Prompt shown above the choice list.',
      }),
      blockProp('scope', {
        type: 'object',
        llmProvides: true,
        description: 'Period context when question is period or customers.',
        jsonSchema: {
          type: 'object',
          properties: {
            start: { type: 'string', format: 'date' },
            end: { type: 'string', format: 'date' },
            customerIds: { type: 'array', items: { type: 'string' } },
          },
        },
      }),
    ],
    outputs: [
      { event: 'select', description: 'User picked a preset or completed an expand row.' },
      { event: 'other', description: 'User submitted Other text.' },
    ],
  },
  {
    componentName: 'DateRangeBlock',
    layer: 'block',
    pattern: 'dateRange',
    description: 'Preset periods plus custom range and Other text row.',
    whenToUse: 'User chooses a reconciliation period without TDS question enum.',
    props: [],
    outputs: [
      { event: 'submit', description: 'Preset or confirmed custom range (start/end).' },
      { event: 'other', description: 'Free-text period answer.' },
    ],
  },
  {
    componentName: 'FileUploadBlock',
    layer: 'block',
    pattern: 'fileAndSource',
    description: 'Pick upload vs portal, stage files, confirm for reconciliation.',
    whenToUse: 'User must attach Form 26AS or similar; host owns file IO.',
    props: [
      blockProp('period', {
        type: 'string',
        llmProvides: true,
        description: 'Display label for the active period (e.g. Q3 FY26).',
      }),
    ],
    outputs: [
      { event: 'confirm', description: 'User confirmed staged sources.' },
      { event: 'files', description: 'File staging metadata from host handlers.' },
    ],
  },
  {
    componentName: 'PortalConnectBlock',
    layer: 'block',
    pattern: 'fileAndSource',
    description: 'Income Tax Portal sign-in embedded in the card.',
    whenToUse: 'User connects portal credentials instead of uploading.',
    props: [
      blockProp('period', {
        type: 'string',
        llmProvides: true,
        description: 'Display period label on the connect card.',
      }),
      blockProp('savedAccounts', {
        type: 'TdsSavedPortalAccount[]',
        hostProvides: true,
        description: 'Host supplies saved credential rows; never invent secrets in LLM JSON.',
      }),
    ],
    outputs: [
      { event: 'connect', description: 'Portal sign-in succeeded.' },
      { event: 'cancel', description: 'User dismissed connect flow.' },
    ],
  },
  {
    componentName: 'EmailDraftBlock',
    layer: 'block',
    pattern: 'structuredEdit',
    description: 'Collections payment-follow-up email editor.',
    whenToUse: 'User edits recipient/subject/body then sends.',
    props: [
      blockProp('draft', { type: 'EmailDraftFields', hostProvides: true, description: 'Host-owned draft state.' }),
      blockProp('recipients', {
        type: 'EmailDraftRecipient[]',
        hostProvides: true,
        description: 'Selectable contacts from host.',
      }),
    ],
    outputs: [
      { event: 'change', description: 'Draft field edited.' },
      { event: 'send', description: 'User sent the email.' },
    ],
  },
  {
    componentName: 'QuestionFrame',
    layer: 'wrapper',
    pattern: null,
    description: 'Scroll/focus wrapper around a child block.',
    whenToUse: 'Optional accessibility label + scroll region inside the master card.',
    props: [
      blockProp('label', {
        type: 'string',
        llmProvides: true,
        default: 'Reconciliation input',
        description: 'Accessible name for the guided input region.',
      }),
    ],
    outputs: [],
  },
];

/** Fields on InteractionCardSpec the LLM may set (not a block component). */
export const cardSpecLlmFields = {
  cardId: { required: true, type: 'string', description: 'Stable id for this card instance.' },
  turnId: { required: false, type: 'string', description: 'Host turn correlation.' },
  header: {
    required: false,
    type: 'object',
    description: 'Card chrome — only place for title/description (not a nested block).',
    jsonSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
      },
    },
  },
  submit: {
    required: false,
    type: 'object',
    description: 'Master card primary action.',
    jsonSchema: {
      type: 'object',
      required: ['blockId', 'label'],
      properties: {
        blockId: { type: 'string' },
        label: { type: 'string' },
        variant: { enum: ['primary', 'secondary'] },
        disabledUntilDirty: { type: 'boolean' },
      },
    },
  },
  children: {
    required: true,
    type: 'array',
    description: 'Nested InteractionBlockSpec[]; each child uses a block from blocks[].',
  },
};
