/**
 * Organism catalog (LLM-facing). Props schemas live in TypeBox on each component.
 */

export const organismAtomComposition = {
  ChoiceList: ['ChoiceOptionsList', 'BlockPrompt'],
  DateRangePicker: ['ChoiceOptionsList', 'DateRangeFields', 'BlockPrompt'],
  TabbedMultiSelect: ['PillTabs', 'ScopedSearchCheckboxList', 'Checkbox', 'Input'],
  FileSourcePicker: ['BlockPrompt', 'FileDropTarget', 'Input'],
  ConnectionForm: ['ChoiceOptionsList', 'Dialog', 'Input', 'Label'],
  StructuredForm: ['Input', 'Textarea', 'Select', 'ChatCardSurface'],
  QuestionFrame: [],
};

export const interaction = {
  lookupGuide: [
    '1. Read patterns and decisionOrder; pick a pattern id.',
    '2. Emit turn.interactionCard (InteractionCardSpec).',
    '3. Children use atoms, molecules, or organisms by component name with generic props.',
    '4. All tiers are LLM-facing — choose the smallest tier that fits.',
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
      registry: ['atoms', 'molecules', 'organisms'],
    },
  },
  layering: {
    atom: { llmEmits: true, registry: 'chat-atoms-metadata.json#atoms' },
    molecule: { llmEmits: true, registry: 'chat-molecules-metadata.json#molecules' },
    organism: { llmEmits: true, registry: 'chat-blocks-metadata.json#organisms' },
  },
  patterns: [
    {
      id: 'singleSelectList',
      summary: 'Pick one option from a short list.',
      preferOrganisms: ['ChoiceList'],
      preferMolecules: ['ChoiceOptionsList'],
      preferAtoms: ['RadioGroup', 'Button'],
    },
    {
      id: 'multiSelectScope',
      summary: 'Pick many items with search and optional tabs.',
      preferOrganisms: ['TabbedMultiSelect'],
      preferMolecules: ['ScopedSearchCheckboxList'],
    },
    {
      id: 'dateRange',
      summary: 'Pick a date range via presets and/or custom fields.',
      preferOrganisms: ['DateRangePicker'],
      preferMolecules: ['DateRangeFields'],
      preferAtoms: ['DateField', 'Label'],
    },
    {
      id: 'fileAndSource',
      summary: 'Upload files or connect an external account.',
      preferOrganisms: ['FileSourcePicker', 'ConnectionForm'],
    },
    {
      id: 'structuredEdit',
      summary: 'Edit structured fields then submit.',
      preferOrganisms: ['StructuredForm'],
    },
  ],
  decisionOrder: [
    'Many items + search/tabs → TabbedMultiSelect or ScopedSearchCheckboxList',
    'One of few options → ChoiceList or ChoiceOptionsList',
    'Date range → DateRangePicker or DateRangeFields + DateField atoms',
    'Files / connection → FileSourcePicker / ConnectionForm',
    'Field edit → StructuredForm or atom compose',
  ],
};

export const organisms = [
  {
    componentName: 'TabbedMultiSelect',
    aliases: ['MultiSelectScopeBlock', 'CustomerScopeBlock', 'CustomerQuestion'],
    sourceFolder: 'src/chat-session/organisms/TabbedMultiSelect',
    pattern: 'multiSelectScope',
    description: 'Searchable multi-select with optional group tab.',
    whenToUse: 'User picks zero or more items; optional tab for item groups.',
    schemaExport: 'TabbedMultiSelectLlmPropsSchema',
    outputs: [
      { callback: 'onDirtyChange', description: 'Journal while editing (masterCard).' },
      { callback: 'onAnswer', description: 'Selected ids (and optional group label).' },
      { callback: 'onOther', description: 'Free-text other value.' },
    ],
  },
  {
    componentName: 'ChoiceList',
    aliases: ['SingleSelectListBlock', 'ChoiceBlock', 'ChoiceQuestion'],
    sourceFolder: 'src/chat-session/organisms/ChoiceList',
    pattern: 'singleSelectList',
    description: 'Titled list of preset/expandable options.',
    whenToUse: 'User picks exactly one value from LLM-provided options.',
    schemaExport: 'ChoiceListLlmPropsSchema',
    outputs: [{ callback: 'onAnswer', description: 'Chosen value string.' }],
  },
  {
    componentName: 'DateRangePicker',
    sourceFolder: 'src/chat-session/organisms/DateRangePicker',
    pattern: 'dateRange',
    description: 'Presets, custom range, optional other text.',
    whenToUse: 'User picks start/end dates from provided presets.',
    schemaExport: 'DateRangePickerLlmPropsSchema',
    outputs: [
      { callback: 'onAnswer', description: 'start and end ISO dates.' },
      { callback: 'onOther', description: 'Free-text answer.' },
    ],
  },
  {
    componentName: 'FileSourcePicker',
    aliases: ['FileUploadBlock'],
    sourceFolder: 'src/chat-session/organisms/FileSourcePicker',
    pattern: 'fileAndSource',
    description: 'Stage a file per slot then continue.',
    whenToUse: 'User must attach a file for a named slot.',
    schemaExport: 'FileSourcePickerLlmPropsSchema',
    outputs: [
      { callback: 'onSelectFiles', description: 'FileList from input.' },
      { callback: 'onAnswer', description: 'User confirmed staged file.' },
      { callback: 'onDirtyChange', description: 'File staged (optional journal).' },
    ],
  },
  {
    componentName: 'ConnectionForm',
    aliases: ['PortalConnectBlock'],
    sourceFolder: 'src/chat-session/organisms/ConnectionForm',
    pattern: 'fileAndSource',
    description: 'Saved credentials or sign-in flow.',
    whenToUse: 'User connects an external account.',
    schemaExport: 'ConnectionFormLlmPropsSchema',
    outputs: [
      { callback: 'onAnswer', description: 'Connection succeeded.' },
      { callback: 'onUpload', description: 'User chose upload instead.' },
    ],
  },
  {
    componentName: 'StructuredForm',
    aliases: ['EmailDraftBlock'],
    sourceFolder: 'src/chat-session/organisms/StructuredForm',
    pattern: 'structuredEdit',
    description: 'Recipient, subject, message fields.',
    whenToUse: 'User edits a small field set then submits.',
    schemaExport: 'StructuredFormLlmPropsSchema',
    outputs: [
      { callback: 'onChange', description: 'Draft patch.' },
      { callback: 'onAnswer', description: 'Submit action (send).' },
    ],
  },
  {
    componentName: 'QuestionFrame',
    sourceFolder: 'src/chat-session/organisms/QuestionFrame',
    pattern: null,
    description: 'Scroll/focus wrapper around a child.',
    whenToUse: 'Optional accessibility label around nested UI.',
    schemaExport: 'QuestionFrameLlmPropsSchema',
    outputs: [],
  },
];

export const cardSpecLlmFields = {
  cardId: { required: true, type: 'string' },
  children: { required: true, type: 'array', description: 'InteractionBlockSpec[]' },
};

/** @deprecated use organisms */
export const blocks = organisms;
export const blockAtomComposition = organismAtomComposition;
