#!/usr/bin/env node
/**
 * Writes schemas/chat-atoms-metadata.json (host atoms, all props + llmProvides flags).
 * Writes schemas/chat-blocks-metadata.json (host blocks, patterns, card LLM fields).
 * Writes schemas/chat-llm-metadata.json (LLM master derived from metadata).
 * Run: npm run chat-ui-registry
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { enrichments, llmAtomsFallbackProtocol, llmMasterCardRules } from './chat-atoms-llm-enrichments.mjs';
import { blockLlmPropsSchemas } from './chat-blocks-llm-schemas.mjs';
import { blockAtomComposition, blocks, cardSpecLlmFields, interaction, organisms } from './chat-blocks-registry.mjs';
import { moleculeLlmPropsSchemas } from './chat-molecules-llm-schemas.mjs';
import { molecules as moleculeRegistry } from './chat-molecules-registry.mjs';

const registryOrganisms = organisms ?? blocks;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemasDir = path.join(root, 'schemas');
const outHostAtoms = path.join(schemasDir, 'chat-atoms-metadata.json');
const outHostBlocks = path.join(schemasDir, 'chat-blocks-metadata.json');
const outLlmMaster = path.join(schemasDir, 'chat-llm-metadata.json');
const outLlmBlocks = path.join(schemasDir, 'chat-llm-blocks-metadata.json');

const dynamicImport = {
  npmPackage: '@valyx/znode',
  moduleFederation: { remote: 'znode', exposedModule: './ChatUI' },
  resolveExport: (componentName) => componentName,
  example: "const ui = await import('znode/ChatUI'); const Component = ui[componentName];",
};

/** @param {boolean} llm - LLM may set this prop in JSON */
function prop(name, type, required, llm, controls = '') {
  return {
    name,
    type,
    required,
    optional: !required,
    llmProvides: llm,
    hostProvides: !llm,
    controls,
  };
}

function c(entry) {
  const componentName = entry.componentName ?? entry.exportName ?? entry.id;
  const props = (entry.props ?? []).map((p) => ({
    name: p.name,
    type: p.type,
    required: p.required,
    optional: p.optional ?? !p.required,
    llmProvides: p.llmProvides ?? p.llmSerializable ?? false,
    hostProvides: p.hostProvides ?? !(p.llmProvides ?? p.llmSerializable ?? false),
    controls: p.controls ?? '',
  }));
  return {
    componentName,
    layer: entry.layer,
    description: entry.description,
    useCase: entry.useCase,
    props,
    input: entry.inputs ?? entry.input ?? { type: 'object', properties: {} },
    output: entry.outputs ?? entry.output ?? [],
    ...(entry.composition ? { composition: entry.composition } : {}),
    ...(entry.hostHydration ? { hostHydration: entry.hostHydration } : {}),
  };
}

function parseEnumFromType(type) {
  if (!type || type.includes('[]') || /React|Handler|\(/.test(type)) return undefined;
  const parts = type
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length < 2) return undefined;
  const typeKeywords = new Set(['boolean', 'string', 'number', 'void', 'indeterminate', 'undefined', 'null']);
  if (parts.some((p) => typeKeywords.has(p))) return undefined;
  return parts;
}

function jsonTypeFromPropType(type) {
  if (/\bboolean\b/.test(type)) return 'boolean';
  if (/\bnumber\b/.test(type)) return 'number';
  if (type.includes('[]')) return 'array';
  return 'string';
}

function buildAtomPropsSchema(atom) {
  const enrichment = enrichments[atom.componentName] ?? {};
  const llmProps = atom.props.filter((p) => p.llmProvides);
  const properties = {};
  const required = [];
  for (const p of llmProps) {
    const isRequired = Boolean(p.required) || atom.input?.required?.includes(p.name);
    const fromInput = atom.input?.properties?.[p.name] ?? {};
    const description = enrichment.props?.[p.name] ?? p.controls ?? '';
    const propSchema = { ...fromInput, description };
    const enumVals = fromInput.enum ?? parseEnumFromType(p.type);
    if (enumVals && !propSchema.enum) propSchema.enum = enumVals;
    if (!propSchema.type) propSchema.type = jsonTypeFromPropType(p.type);
    properties[p.name] = propSchema;
    if (isRequired) required.push(p.name);
  }
  return {
    type: 'object',
    properties,
    ...(required.length ? { required: [...new Set(required)] } : {}),
  };
}

function buildBlockPropsSchema(block) {
  const fromRegistry = blockLlmPropsSchemas[block.componentName];
  if (fromRegistry) return structuredClone(fromRegistry);

  const llmProps = (block.props ?? []).filter((p) => p.llmProvides);
  if (!llmProps.length && block.schemaExport) {
    return {
      type: 'object',
      description: `Serializable props: import ${block.schemaExport} from component folder (TypeBox source of truth).`,
      additionalProperties: true,
    };
  }
  const properties = {};
  const required = [];
  for (const p of llmProps) {
    let propSchema;
    if (p.jsonSchema) propSchema = { ...p.jsonSchema, description: p.description };
    else if (p.enum) propSchema = { type: 'string', enum: p.enum, description: p.description };
    else if (p.type?.includes('[]')) propSchema = { type: 'array', description: p.description };
    else propSchema = { type: 'string', description: p.description };
    if (p.default !== undefined) propSchema.default = p.default;
    properties[p.name] = propSchema;
    if (p.required) required.push(p.name);
  }
  return {
    type: 'object',
    properties,
    ...(required.length ? { required } : {}),
  };
}

function cardSpecToPropsSchema(cardSpecLlmFields) {
  const properties = {};
  const required = [];
  for (const [name, field] of Object.entries(cardSpecLlmFields)) {
    const { required: isReq, description, jsonSchema, enum: enumVals, type } = field;
    properties[name] =
      jsonSchema != null
        ? { ...jsonSchema, description }
        : {
            type: type ?? 'string',
            ...(enumVals ? { enum: enumVals } : {}),
            description,
          };
    if (isReq) required.push(name);
  }
  return { type: 'object', properties, ...(required.length ? { required } : {}) };
}

function finalizeHostAtom(atom) {
  const enrichment = enrichments[atom.componentName] ?? {};
  const hostProps = atom.props
    .filter((p) => !p.llmProvides)
    .map((p) => ({
      name: p.name,
      type: p.type,
      required: Boolean(p.required),
      description: p.controls || '',
    }));
  return {
    componentName: atom.componentName,
    layer: atom.layer,
    description: enrichment.description ?? atom.description,
    whenToUse: enrichment.whenToUse ?? atom.useCase,
    hostProps,
    input: atom.input,
    output: atom.output ?? [],
  };
}

/** Parse *LlmPropsSchema / *PropsSchema from organism TypeBox files for host callback prop names. */
function schemaHostPropsFromFolder(sourceFolder) {
  const folder = path.join(root, sourceFolder);
  const componentName = path.basename(folder);
  const schemaPath = path.join(folder, `${componentName}.schema.ts`);
  if (!existsSync(schemaPath)) return [];
  const src = readFileSync(schemaPath, 'utf8');
  const llmMatch = src.match(/LlmPropsSchema\s*=\s*Type\.Object\(\{([\s\S]*?)\}\s*(?:,|\))/);
  const llmKeys = new Set();
  if (llmMatch) {
    for (const m of llmMatch[1].matchAll(/^\s*['"]?([a-zA-Z][a-zA-Z0-9_-]*)['"]?\s*:/gm)) {
      llmKeys.add(m[1]);
    }
  }
  const hostNames = new Set();
  const propsPart = src.includes('PropsSchema') ? src.slice(src.indexOf('PropsSchema')) : src;
  const fnProp = /^\s+(on[A-Z][a-zA-Z0-9]*|registerCommit|blockId)\s*:/gm;
  for (const m of propsPart.matchAll(fnProp)) {
    if (!llmKeys.has(m[1])) hostNames.add(m[1]);
  }
  return [...hostNames].sort().map((name) => ({
    name,
    type: name === 'blockId' ? 'string' : 'function',
    required: name.startsWith('onAnswer'),
    description: '',
  }));
}

function finalizeHostBlock(block) {
  const fromSchema = block.sourceFolder ? schemaHostPropsFromFolder(block.sourceFolder) : [];
  const hostProps =
    fromSchema.length > 0
      ? fromSchema
      : (block.props ?? [])
          .filter((p) => !p.llmProvides)
          .map((p) => ({
            name: p.name,
            type: p.type,
            required: Boolean(p.required),
            description: p.description,
          }));
  const { props: _drop, ...rest } = block;
  const aliasExportMap =
    block.aliases?.length > 0
      ? Object.fromEntries(block.aliases.map((alias) => [alias, block.componentName]))
      : undefined;
  return {
    ...rest,
    hostProps,
    ...(aliasExportMap ? { aliasExportMap } : {}),
  };
}

function toLlmAtom(atom) {
  const enrichment = enrichments[atom.componentName] ?? {};
  const userEvents = (atom.output ?? []).map((o) => ({
    event: o.event,
    description: enrichment.userEvents?.[o.event] ?? `User fired event ${o.event}.`,
    payload: o.payload,
  }));
  return {
    componentName: atom.componentName,
    description: enrichment.description ?? atom.description,
    whenToUse: enrichment.whenToUse ?? atom.useCase,
    propsSchema: buildAtomPropsSchema(atom),
    ...(userEvents.length ? { userEvents } : {}),
  };
}

function toLlmBlock(block) {
  const composition = blockAtomComposition[block.componentName];
  return {
    componentName: block.componentName,
    ...(block.aliases?.length ? { aliases: block.aliases } : {}),
    ...(block.deprecatedAliases?.length ? { deprecatedAliases: block.deprecatedAliases } : {}),
    ...(block.sourceFolder ? { sourceFolder: block.sourceFolder } : {}),
    ...(block.uiShape ? { uiShape: block.uiShape } : {}),
    ...(block.cardinality ? { cardinality: block.cardinality } : {}),
    ...(block.pattern ? { pattern: block.pattern } : {}),
    ...(composition?.length ? { composition } : {}),
    description: block.description,
    whenToUse: block.whenToUse,
    propsSchema: buildBlockPropsSchema(block),
    outputs: (block.outputs ?? []).map((o) => ({
      callback: o.callback ?? o.event,
      description: o.description,
    })),
  };
}

const optionSchema = {
  type: 'array',
  items: {
    type: 'object',
    required: ['value', 'label'],
    properties: { value: { type: 'string' }, label: { type: 'string' }, disabled: { type: 'boolean' } },
  },
};

const atoms = [
  c({
    componentName: 'Button',
    layer: 'atom',
    description: 'Primary interactive control for submit, choices, chrome.',
    useCase: 'Submit turn, choice rows, header actions.',
    props: [
      prop('variant', 'ghost|primary|secondary|destructive|link', false, true, 'Visual emphasis.'),
      prop('size', 'default|sm|lg|icon|icon-sm|icon-lg', false, true, 'default=32px; sm=chrome.'),
      prop('loading', 'boolean', false, true, 'Async submit spinner.'),
      prop('success', 'boolean', false, true, 'Success flash after submit.'),
      prop('disabled', 'boolean', false, true, 'Disable interaction.'),
      prop('children', 'ReactNode', true, true, 'Button label or icon.'),
      prop('onClick', '() => void', false, false, 'Click handler (host).'),
      prop('type', 'button|submit', false, true, 'Form submit vs button.'),
    ],
    input: {
      type: 'object',
      properties: {
        variant: { type: 'string' },
        size: { type: 'string' },
        loading: { type: 'boolean' },
        success: { type: 'boolean' },
        disabled: { type: 'boolean' },
        children: { type: 'string' },
        type: { type: 'string' },
      },
    },
    output: [{ event: 'click', payload: { type: 'object', properties: {} } }],
  }),
  c({
    componentName: 'Checkbox',
    layer: 'atom',
    description: 'Boolean toggle used in customer lists.',
    useCase: 'In-thread multi-select beside customer names.',
    props: [
      prop('checked', 'boolean | indeterminate', false, true, 'Selected state.'),
      prop('defaultChecked', 'boolean', false, true, 'Uncontrolled initial state.'),
      prop('disabled', 'boolean', false, true, 'Non-interactive row.'),
      prop('onCheckedChange', '(checked: boolean) => void', false, false, 'Selection changed.'),
      prop('aria-label', 'string', false, true, 'Accessible name when no visible label.'),
    ],
    input: {
      type: 'object',
      properties: { checked: { type: 'boolean' }, disabled: { type: 'boolean' }, 'aria-label': { type: 'string' } },
    },
    output: [
      {
        event: 'checkedChange',
        payload: { type: 'object', required: ['checked'], properties: { checked: { type: 'boolean' } } },
      },
    ],
  }),
  c({
    componentName: 'MultiSelectList',
    layer: 'atom',
    description: 'Scrollable checkbox list for many-of-many selection (no search chrome).',
    useCase: 'Atoms-only multiSelectList pattern; prefer TabbedMultiSelect for in-thread scope with tabs/search.',
    props: [
      prop('options', 'MultiSelectOption[]', true, true, '{ id, label } rows.'),
      prop('selectedIds', 'string[]', true, true, 'Selected option ids.'),
      prop('aria-label', 'string', false, true, 'Fieldset accessible name.'),
      prop('onSelectedChange', '(ids: string[]) => void', false, false, 'Selection changed.'),
    ],
    input: {
      type: 'object',
      required: ['options', 'selectedIds'],
      properties: {
        options: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id', 'label'],
            properties: { id: { type: 'string' }, label: { type: 'string' }, disabled: { type: 'boolean' } },
          },
        },
        selectedIds: { type: 'array', items: { type: 'string' } },
        'aria-label': { type: 'string' },
      },
    },
    output: [
      {
        event: 'onSelectedChange',
        payload: {
          type: 'object',
          required: ['selectedIds'],
          properties: { selectedIds: { type: 'array', items: { type: 'string' } } },
        },
      },
    ],
  }),
  c({
    componentName: 'ScopedSearchCheckboxList',
    layer: 'atom',
    description: 'Search field + checkbox list (implementation primitive for scope UI).',
    useCase:
      'Rare atoms-only flows; product in-thread scope uses TabbedMultiSelect block instead of emitting this atom.',
    props: [
      prop('searchValue', 'string', true, true, 'Controlled search query.'),
      prop('searchPlaceholder', 'string', false, true, 'Search input placeholder.'),
      prop('searchLabel', 'string', false, true, 'aria-label for search field.'),
      prop('options', 'MultiSelectOption[]', true, true, 'Checkbox rows.'),
      prop('selectedIds', 'string[]', true, true, 'Selected ids.'),
      prop('emptyMessage', 'string', false, true, 'Shown when options empty.'),
      prop('onSearchChange', '(value: string) => void', false, false, 'Search query changed.'),
      prop('onSelectedChange', '(ids: string[]) => void', false, false, 'Selection changed.'),
    ],
    input: {
      type: 'object',
      required: ['searchValue', 'options', 'selectedIds'],
      properties: {
        searchValue: { type: 'string' },
        options: { type: 'array' },
        selectedIds: { type: 'array', items: { type: 'string' } },
      },
    },
    output: [
      {
        event: 'onSelectedChange',
        payload: {
          type: 'object',
          required: ['selectedIds'],
          properties: { selectedIds: { type: 'array', items: { type: 'string' } } },
        },
      },
    ],
  }),
  c({
    componentName: 'Combobox',
    layer: 'atom',
    description: 'Searchable multi-select with chip display.',
    useCase: 'Form-side segment multi-select — not in-thread TabbedMultiSelect.',
    props: [
      prop('options', 'ComboboxOption[]', true, true, 'value + label pairs.'),
      prop('value', 'string[]', true, true, 'Selected option values.'),
      prop('onChange', '(value: string[]) => void', true, false, 'Chips updated.'),
      prop('placeholder', 'string', false, true, 'Empty trigger label.'),
      prop('searchPlaceholder', 'string', false, true, 'Search field placeholder.'),
      prop('emptyText', 'string', false, true, 'No search results copy.'),
      prop('className', 'string', false, true, 'Width/layout.'),
    ],
    input: {
      type: 'object',
      required: ['options', 'value'],
      properties: {
        options: optionSchema,
        value: { type: 'array', items: { type: 'string' } },
        placeholder: { type: 'string' },
        searchPlaceholder: { type: 'string' },
      },
    },
    output: [
      {
        event: 'change',
        payload: {
          type: 'object',
          required: ['value'],
          properties: { value: { type: 'array', items: { type: 'string' } } },
        },
      },
    ],
  }),
  c({
    componentName: 'SelectCombobox',
    layer: 'atom',
    description: 'Searchable single-select dropdown.',
    useCase: 'Pick one segment or enum with filtering.',
    props: [
      prop('options', 'ComboboxOption[]', true, true, 'Choices.'),
      prop('value', 'string', true, true, 'Selected value.'),
      prop('onChange', '(value: string) => void', true, false, 'New selection.'),
      prop('placeholder', 'string', false, true, 'Unset label.'),
      prop('searchPlaceholder', 'string', false, true, 'Search hint.'),
      prop('disabled', 'boolean', false, true, 'Read-only.'),
      prop('autoFocus', 'boolean', false, true, 'Open list after mount.'),
      prop('ariaLabel', 'string', false, true, 'Trigger a11y name.'),
    ],
    input: {
      type: 'object',
      required: ['options', 'value'],
      properties: {
        options: optionSchema,
        value: { type: 'string' },
        placeholder: { type: 'string' },
        disabled: { type: 'boolean' },
      },
    },
    output: [
      { event: 'change', payload: { type: 'object', required: ['value'], properties: { value: { type: 'string' } } } },
    ],
  }),
  c({
    componentName: 'Select',
    layer: 'atom',
    description: 'Radix single-select for short lists.',
    useCase: 'Period enum without search.',
    props: [
      prop('value', 'string', false, true, 'Controlled value.'),
      prop('defaultValue', 'string', false, true, 'Initial value.'),
      prop('onValueChange', '(value: string) => void', false, false, 'Value picked.'),
      prop('disabled', 'boolean', false, true, 'Disable.'),
      prop('items', 'SelectItem[]', true, true, 'Options as value + label.'),
      prop('children', 'SelectTrigger/Content/Item', true, false, 'Host composes items.'),
    ],
    input: {
      type: 'object',
      required: ['items'],
      properties: {
        value: { type: 'string' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            required: ['value', 'label'],
            properties: { value: { type: 'string' }, label: { type: 'string' } },
          },
        },
      },
    },
    output: [
      {
        event: 'valueChange',
        payload: { type: 'object', required: ['value'], properties: { value: { type: 'string' } } },
      },
    ],
  }),
  c({
    componentName: 'RadioGroup',
    layer: 'atom',
    description: 'Vertical single-choice radio list.',
    useCase: 'Portal vs upload source in a guided branch.',
    props: [
      prop('label', 'string', true, true, 'Fieldset legend text.'),
      prop('description', 'string', false, true, 'Helper under label.'),
      prop('value', 'string', true, true, 'Selected option value.'),
      prop('options', 'RadioGroupOption[]', true, true, 'value, label, optional disabled.'),
      prop('onChange', '(value: string) => void', true, false, 'Selection committed.'),
      prop('name', 'string', false, true, 'Group name for a11y.'),
    ],
    input: {
      type: 'object',
      required: ['label', 'value', 'options'],
      properties: {
        label: { type: 'string' },
        value: { type: 'string' },
        description: { type: 'string' },
        options: optionSchema,
      },
    },
    output: [
      { event: 'change', payload: { type: 'object', required: ['value'], properties: { value: { type: 'string' } } } },
    ],
  }),
  c({
    componentName: 'Input',
    layer: 'atom',
    description: 'Native text input styled for Finova.',
    useCase: 'Customer search, rename field, free-text other.',
    props: [
      prop('type', 'string', false, true, 'search, text, email, etc.'),
      prop('value', 'string', false, true, 'Controlled value.'),
      prop('defaultValue', 'string', false, true, 'Uncontrolled initial.'),
      prop('placeholder', 'string', false, true, 'Placeholder.'),
      prop('disabled', 'boolean', false, true, 'Disable.'),
      prop('onChange', 'ChangeEventHandler', false, false, 'Input changed.'),
      prop('aria-label', 'string', false, true, 'Accessible name.'),
    ],
    input: {
      type: 'object',
      properties: {
        type: { type: 'string' },
        value: { type: 'string' },
        placeholder: { type: 'string' },
        disabled: { type: 'boolean' },
      },
    },
    output: [
      { event: 'change', payload: { type: 'object', required: ['value'], properties: { value: { type: 'string' } } } },
    ],
  }),
  c({
    componentName: 'Textarea',
    layer: 'atom',
    description: 'Multi-line text for drafts and longer answers inside blocks.',
    useCase: 'EmailDraftBlock message field, free-text Other rows in scope blocks.',
    props: [
      prop('value', 'string', false, true, 'Controlled text.'),
      prop('placeholder', 'string', false, true, 'Hint.'),
      prop('rows', 'number', false, true, 'Visible height.'),
      prop('disabled', 'boolean', false, true, 'Disable.'),
      prop('onChange', 'ChangeEventHandler', false, false, 'Text changed.'),
    ],
    input: {
      type: 'object',
      properties: { value: { type: 'string' }, placeholder: { type: 'string' }, rows: { type: 'number' } },
    },
    output: [
      { event: 'change', payload: { type: 'object', required: ['value'], properties: { value: { type: 'string' } } } },
    ],
  }),
  c({
    componentName: 'Label',
    layer: 'atom',
    description: 'Accessible label for form controls.',
    useCase: 'Pair with Input, DateField, Combobox.',
    props: [
      prop('htmlFor', 'string', false, true, 'Associated control id.'),
      prop('children', 'ReactNode', true, true, 'Label text.'),
    ],
    input: {
      type: 'object',
      required: ['children'],
      properties: { children: { type: 'string' }, htmlFor: { type: 'string' } },
    },
    output: [],
  }),
  c({
    componentName: 'DateField',
    layer: 'atom',
    description: 'Date or datetime-local input with calendar icon.',
    useCase: 'DateRangeQuestion custom period.',
    props: [
      prop('value', 'string', true, true, 'ISO date YYYY-MM-DD.'),
      prop('onChange', '(value: string) => void', true, false, 'Date picked.'),
      prop('type', 'date|datetime-local', false, true, 'Precision.'),
      prop('min', 'string', false, true, 'Min date.'),
      prop('max', 'string', false, true, 'Max date.'),
      prop('size', 'default|sm', false, true, 'Row density.'),
      prop('disabled', 'boolean', false, true, 'Disable.'),
      prop('id', 'string', false, true, 'For Label htmlFor.'),
    ],
    input: {
      type: 'object',
      required: ['value'],
      properties: {
        value: { type: 'string', format: 'date' },
        min: { type: 'string' },
        max: { type: 'string' },
        type: { type: 'string' },
      },
    },
    output: [
      { event: 'change', payload: { type: 'object', required: ['value'], properties: { value: { type: 'string' } } } },
    ],
  }),
  c({
    componentName: 'PillTabs',
    layer: 'atom',
    description: 'Segmented pill control for sibling views.',
    useCase: 'Item vs group tabs in TabbedMultiSelect (variant=control, compact).',
    props: [
      prop('tabs', 'PillTab[]', true, true, 'id, label, count, badge, disabled.'),
      prop('activeTab', 'string', true, true, 'Selected tab id.'),
      prop('onChange', '(id) => void', true, false, 'Tab switched.'),
      prop('variant', 'nav|control', false, true, 'control for in-turn forms.'),
      prop('compact', 'boolean', false, true, 'Tighter spacing in questions.'),
      prop('stretch', 'boolean', false, true, 'Equal width tabs.'),
    ],
    input: {
      type: 'object',
      required: ['tabs', 'activeTab'],
      properties: {
        tabs: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id', 'label'],
            properties: { id: { type: 'string' }, label: { type: 'string' }, count: { type: 'number' } },
          },
        },
        activeTab: { type: 'string' },
        variant: { enum: ['nav', 'control'] },
        compact: { type: 'boolean' },
      },
    },
    output: [
      {
        event: 'change',
        payload: { type: 'object', required: ['activeTab'], properties: { activeTab: { type: 'string' } } },
      },
    ],
  }),
  c({
    componentName: 'CardIcon',
    layer: 'atom',
    description: 'Rounded icon badge beside card titles.',
    useCase: 'Visual anchor in ChatCardHeader / StructuredForm.',
    props: [prop('icon', 'IconData', true, false, 'Hugeicons stroke icon data from host.')],
    input: { type: 'object', properties: {} },
    output: [],
  }),
  c({
    componentName: 'ChatCardHeader',
    layer: 'atom',
    description: 'Title row for in-thread cards (prefer InteractionCardSpec.header in master cards).',
    useCase: 'Atoms-only tool cards; not a child block inside InteractionCardSpec.',
    props: [
      prop('title', 'string', true, true, 'Heading text.'),
      prop('description', 'string', false, true, 'Optional subtitle.'),
      prop('id', 'string', false, true, 'Heading element id for aria.'),
    ],
    input: {
      type: 'object',
      required: ['title'],
      properties: { title: { type: 'string' }, description: { type: 'string' }, id: { type: 'string' } },
    },
    output: [],
  }),
  c({
    componentName: 'FileDropTarget',
    layer: 'atom',
    description: 'Upload label affordance (host wires hidden file input).',
    useCase: 'File pick UI inside FileSourcePicker.',
    props: [prop('children', 'ReactNode', true, false, 'Usually FileDropTargetLabel.')],
    input: { type: 'object', properties: {} },
    output: [],
  }),
  c({
    componentName: 'Card',
    layer: 'atom',
    description: 'Bordered surface with Header/Content/Footer slots.',
    useCase: 'In-thread metric or tool summary blocks.',
    props: [
      prop('className', 'string', false, true, 'Layout.'),
      prop('children', 'ReactNode', true, false, 'CardHeader, CardContent, etc.'),
    ],
    input: { type: 'object', properties: { className: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'ChatCardSurface',
    layer: 'token',
    description: 'Styled wrapper matching agent chat card tokens.',
    useCase: 'Outer shell for guided questions and tool cards.',
    props: [
      prop('density', 'default|padded', false, true, 'padded adds inner spacing.'),
      prop('as', 'div|section|article', false, true, 'Semantic element.'),
      prop('className', 'string', false, true, 'Extra classes.'),
      prop('children', 'ReactNode', true, false, 'Turn content.'),
    ],
    input: { type: 'object', properties: { density: { enum: ['default', 'padded'] }, className: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'ShimmerText',
    layer: 'token',
    description: 'Shimmer styling for loading assistant copy.',
    useCase: 'Working/tool running placeholder text.',
    props: [
      prop('children', 'ReactNode', true, true, 'Text to shimmer.'),
      prop('className', 'string', false, true, 'Extra classes.'),
    ],
    input: { type: 'object', required: ['children'], properties: { children: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'Disclosure',
    layer: 'token',
    description: 'Native details/summary expandable block.',
    useCase: 'Expand step details inside a turn.',
    props: [
      prop('summary', 'ReactNode', true, true, 'Summary row label.'),
      prop('defaultOpen', 'boolean', false, true, 'Initially expanded.'),
      prop('open', 'boolean', false, true, 'Controlled open state.'),
      prop('children', 'ReactNode', true, false, 'Expanded body.'),
    ],
    input: {
      type: 'object',
      required: ['summary'],
      properties: { summary: { type: 'string' }, defaultOpen: { type: 'boolean' }, open: { type: 'boolean' } },
    },
    output: [{ event: 'toggle', payload: { type: 'object', properties: { open: { type: 'boolean' } } } }],
  }),
  c({
    componentName: 'Kbd',
    layer: 'atom',
    description: 'Keyboard shortcut badge.',
    useCase: 'Numbered choice shortcuts in ChoiceOptionRow.',
    props: [prop('children', 'ReactNode', true, true, 'Key label e.g. 1 or ⌘K.')],
    input: { type: 'object', required: ['children'], properties: { children: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'Separator',
    layer: 'atom',
    description: 'Horizontal or vertical divider.',
    useCase: 'Between card sections or option groups.',
    props: [
      prop('orientation', 'horizontal|vertical', false, true, 'Layout axis.'),
      prop('className', 'string', false, true, 'Spacing.'),
    ],
    input: { type: 'object', properties: { orientation: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'ScrollArea',
    layer: 'atom',
    description: 'Scrollable region with styled scrollbar.',
    useCase: 'Long customer checkbox lists.',
    props: [
      prop('className', 'string', false, true, 'Height/width.'),
      prop('children', 'ReactNode', true, false, 'Scrollable content.'),
    ],
    input: { type: 'object', properties: { className: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'Skeleton',
    layer: 'atom',
    description: 'Loading placeholder block.',
    useCase: 'Card or row loading shapes.',
    props: [prop('className', 'string', false, true, 'Width/height via Tailwind.')],
    input: { type: 'object', properties: { className: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'ButtonGroup',
    layer: 'atom',
    description: 'Clusters related header actions.',
    useCase: 'Chat header workflow + menu row.',
    props: [
      prop('className', 'string', false, true, 'Layout.'),
      prop('children', 'ReactNode', true, false, 'Buttons.'),
    ],
    input: { type: 'object', properties: { className: { type: 'string' } } },
    output: [],
  }),
  c({
    componentName: 'InputGroup',
    layer: 'atom',
    description: 'Input with prefix/suffix addons.',
    useCase: 'Currency or search-with-icon fields in questions.',
    props: [
      prop('className', 'string', false, true, 'Wrapper.'),
      prop('children', 'ReactNode', true, false, 'InputGroupAddon + Input.'),
    ],
    input: { type: 'object', properties: {} },
    output: [],
  }),
  c({
    componentName: 'Dialog',
    layer: 'atom',
    description: 'Modal dialog shell (rename chat).',
    useCase: 'ChatActionDialog content.',
    props: [
      prop('open', 'boolean', false, true, 'Visible.'),
      prop('onOpenChange', '(open: boolean) => void', false, false, 'Open/close.'),
      prop('children', 'ReactNode', true, false, 'DialogContent.'),
    ],
    input: { type: 'object', properties: { open: { type: 'boolean' } } },
    output: [{ event: 'openChange', payload: { type: 'object', properties: { open: { type: 'boolean' } } } }],
  }),
  c({
    componentName: 'AlertDialog',
    layer: 'atom',
    description: 'Blocking confirm dialog.',
    useCase: 'Delete chat confirmation.',
    props: [
      prop('open', 'boolean', false, true, 'Visible.'),
      prop('onOpenChange', '(open: boolean) => void', false, false, 'Dismiss.'),
      prop('children', 'ReactNode', true, false, 'Title, description, actions.'),
    ],
    input: { type: 'object', properties: { open: { type: 'boolean' } } },
    output: [
      { event: 'confirm', payload: { type: 'object', properties: {} } },
      { event: 'cancel', payload: { type: 'object', properties: {} } },
    ],
  }),
  c({
    componentName: 'DropdownMenu',
    layer: 'atom',
    description: 'Action menu from trigger button.',
    useCase: 'Chat overflow, upload menu.',
    props: [
      prop('open', 'boolean', false, true, 'Controlled open.'),
      prop('onOpenChange', '(open: boolean) => void', false, false, 'Menu toggled.'),
      prop('children', 'ReactNode', true, false, 'Trigger + DropdownMenuContent.'),
    ],
    input: { type: 'object', properties: { open: { type: 'boolean' } } },
    output: [{ event: 'select', payload: { type: 'object', properties: { action: { type: 'string' } } } }],
  }),
  c({
    componentName: 'Popover',
    layer: 'atom',
    description: 'Floating anchored panel.',
    useCase: 'Combobox list surface.',
    props: [
      prop('open', 'boolean', false, true, 'Visible.'),
      prop('onOpenChange', '(open: boolean) => void', false, false, 'Open changed.'),
      prop('children', 'ReactNode', true, false, 'Trigger + content.'),
    ],
    input: { type: 'object', properties: { open: { type: 'boolean' } } },
    output: [{ event: 'openChange', payload: { type: 'object', properties: { open: { type: 'boolean' } } } }],
  }),
  c({
    componentName: 'Tooltip',
    layer: 'atom',
    description: 'Hover/focus hint.',
    useCase: 'Icon buttons in chrome.',
    props: [
      prop('content', 'string', true, true, 'Tooltip message.'),
      prop('children', 'ReactNode', true, false, 'TooltipProvider > Tooltip > Trigger + Content.'),
    ],
    input: { type: 'object', required: ['content'], properties: { content: { type: 'string' } } },
    output: [],
  }),
];

const hostAtomEntries = atoms.map(finalizeHostAtom);

const LLM_SCHEMA_VERSION = '1.3.0';

const llmPreface = {
  summary:
    '@valyx/znode supplies atoms, molecules, and organisms via znode/ChatUI. The assistant emits component names with serializable props only (TypeBox propsSchema); the host binds callbacks.',
  paragraphs: [
    'Default output: turn.interactionCard with children[] using atoms, molecules, or organisms by name.',
    'Pick a pattern (patterns + decisionOrder), then emit the smallest tier that fits. All three tiers are LLM-facing.',
    'Never emit transcript/layout shells or ChatInteractionCard as a child. Card title belongs in spec.header.',
  ],
};

const documentStructure = [
  'preface',
  'documentStructure',
  'propsSchemaGuide',
  'layering',
  'decisionOrder',
  'dateEmissionGuide',
  'patterns',
  'interactionCard',
  'rules',
  'blocks',
  'atoms',
  'atomsFallbackProtocol',
];

const propsSchemaGuide = {
  meaning:
    'Each component propsSchema lists every prop the LLM may set. required[] lists mandatory keys; other keys in properties are optional.',
  omit: 'Props the host hydrates (customers, draft, upload handlers) are absent from LLM propsSchema — see chat-blocks-metadata.json / chat-atoms-metadata.json hostProps.',
  types: 'Use enum, format, and description on each property; do not invent undeclared keys or callback props.',
};

const hostAtoms = {
  schemaVersion: LLM_SCHEMA_VERSION,
  scope: 'atoms',
  audience: 'host',
  description:
    'Tier-1 chat atoms for the host: hostProps (callbacks/data you hydrate), input/output JSON shapes. Prompt order: chat-llm-metadata.json → documentStructure.',
  llmMaster: 'chat-llm-metadata.json',
  dynamicImport,
  atoms: hostAtomEntries,
};

const hostBlocks = {
  schemaVersion: LLM_SCHEMA_VERSION,
  scope: 'blocks',
  audience: 'host',
  package: '@valyx/znode',
  description:
    'Master-card blocks + patterns. hostProps = host hydration; LLM propsSchema in chat-llm-metadata.json (read documentStructure).',
  llmMaster: 'chat-llm-metadata.json',
  masterCardHost: 'valyx-react (zoolander)',
  cardSpecSchema: 'chat-interaction-card.schema.json',
  sourceRoot: 'src/chat-session',
  interaction,
  blockAtomComposition,
  organisms: registryOrganisms.map(finalizeHostBlock),
  blocks: registryOrganisms.map(finalizeHostBlock),
};

const llmAtomEntries = atoms.map(toLlmAtom);

const llmMaster = {
  schemaVersion: LLM_SCHEMA_VERSION,
  audience: 'llm',
  purpose:
    'LLM bundle: read documentStructure in order. propsSchema.properties lists all settable props; required[] marks mandatory keys only.',
  integrationGuide: 'docs/chat-interactive-ui.md',
  humanCatalog: 'docs/chat-interaction-catalog.md',
  preface: llmPreface,
  documentStructure,
  propsSchemaGuide,
  layering: interaction.layering,
  decisionOrder: interaction.decisionOrder,
  ...(interaction.dateEmissionGuide ? { dateEmissionGuide: interaction.dateEmissionGuide } : {}),
  patterns: interaction.patterns,
  blockAtomComposition,
  interactionCard: {
    description:
      'InteractionCardSpec JSON on turn.interactionCard — rendered by zoolander ChatInteractionCard, not imported from @valyx/znode.',
    propsSchema: cardSpecToPropsSchema(cardSpecLlmFields),
  },
  rules: llmMasterCardRules,
  organisms: registryOrganisms.map(toLlmBlock),
  blocks: registryOrganisms.map(toLlmBlock),
  molecules: moleculeRegistry.map((m) => ({
    componentName: m.componentName,
    description: m.description,
    whenToUse: m.whenToUse,
    propsSchema: moleculeLlmPropsSchemas[m.componentName] ?? {
      type: 'object',
      description: `See ${m.schemaExport} in ${m.sourceFolder} (TypeBox).`,
      additionalProperties: true,
    },
    ...(m.composition ? { composition: m.composition } : {}),
  })),
  atoms: llmAtomEntries,
  atomsFallbackProtocol: llmAtomsFallbackProtocol,
  cardSpecSchema: 'chat-interaction-card.schema.json',
  primaryExport: 'blocks',
  lookupGuide: interaction.lookupGuide,
  rendering: interaction.rendering,
  hostRegistries: {
    atoms: 'chat-atoms-metadata.json',
    blocks: 'chat-blocks-metadata.json',
  },
};

const outMolecules = path.join(schemasDir, 'chat-molecules-metadata.json');
const hostMolecules = {
  schemaVersion: LLM_SCHEMA_VERSION,
  scope: 'molecules',
  audience: 'host',
  molecules: moleculeRegistry,
};

const patternBlockOrganisms = registryOrganisms.filter(
  (o) => o.pattern && interaction.patterns.some((p) => p.id === o.pattern),
);
const llmBlockEntries = patternBlockOrganisms.map(toLlmBlock);

const blocksByPattern = Object.fromEntries(
  interaction.patterns.map((p) => [
    p.id,
    llmBlockEntries.filter((b) => b.pattern === p.id).map((b) => b.componentName),
  ]),
);

const llmBlocksBundle = {
  schemaVersion: LLM_SCHEMA_VERSION,
  audience: 'llm',
  purpose:
    'Slim LLM bundle for the five interaction patterns (singleSelectList, multiSelectScope, dateRange, fileAndSource, structuredEdit). Full propsSchema per block; load with chat-llm-metadata.json for atoms fallback.',
  fullBundle: 'chat-llm-metadata.json',
  hostRegistry: 'chat-blocks-metadata.json',
  integrationGuide: 'docs/chat-interactive-ui.md',
  humanCatalog: 'docs/chat-interaction-catalog.md',
  documentStructure: [
    'preface',
    'documentStructure',
    'propsSchemaGuide',
    'decisionOrder',
    'patterns',
    'blocksByPattern',
    'interactionCard',
    'rules',
    'blocks',
    'samples',
  ],
  preface: {
    summary:
      'Emit turn.interactionCard whose children[] use these block components by name. Set only keys listed in each block propsSchema.properties; required[] keys are mandatory.',
    paragraphs: [
      'Match the user goal to a pattern id, then emit the listed preferOrganisms component with serializable props.',
      'Card title and submit chrome live on InteractionCardSpec (header, submit) — not inside block props.',
      'Callbacks (onAnswer, onDirtyChange, …) are host-owned; declare them on each child.outputs in the card spec.',
    ],
  },
  propsSchemaGuide,
  decisionOrder: interaction.decisionOrder,
  patterns: interaction.patterns,
  blocksByPattern,
  interactionCard: llmMaster.interactionCard,
  rules: llmMasterCardRules,
  blocks: llmBlockEntries,
  samples: {
    singleSelectList: 'schemas/samples/agent-interaction-card-period-choice.json',
    multiSelectScope: 'schemas/samples/agent-interaction-card-customer-scope.json',
  },
  cardSpecSchema: 'chat-interaction-card.schema.json',
  lookupGuide: interaction.lookupGuide.slice(0, 3),
};

writeFileSync(outHostAtoms, JSON.stringify(hostAtoms, null, 2) + '\n');
writeFileSync(outHostBlocks, JSON.stringify(hostBlocks, null, 2) + '\n');
writeFileSync(outMolecules, JSON.stringify(hostMolecules, null, 2) + '\n');
writeFileSync(outLlmMaster, JSON.stringify(llmMaster, null, 2) + '\n');
writeFileSync(outLlmBlocks, JSON.stringify(llmBlocksBundle, null, 2) + '\n');
console.log(`Wrote ${outHostAtoms} (${hostAtoms.atoms.length} atoms)`);
console.log(
  `Wrote ${outHostBlocks} (${hostBlocks.blocks.length} blocks, ${hostBlocks.interaction.patterns.length} patterns)`,
);
console.log(`Wrote ${outLlmMaster} (LLM master)`);
console.log(`Wrote ${outLlmBlocks} (${llmBlocksBundle.blocks.length} pattern blocks)`);

const schemaJsonFiles = readdirSync(schemasDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => path.join(schemasDir, f));
const prettier = spawnSync(
  process.execPath,
  [path.join(root, 'node_modules/prettier/bin/prettier.cjs'), '--write', ...schemaJsonFiles],
  { cwd: root, stdio: 'inherit' },
);
if (prettier.status !== 0) {
  console.error('chat-ui-registry: Prettier failed on schemas/*.json');
  process.exit(prettier.status ?? 1);
}
