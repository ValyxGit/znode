/**
 * Generates schemas/chat-llm-metadata.json from the components themselves (docs/restructure-plan.md, "LLM metadata").
 *
 *   npm run metadata   → writes the file (UPDATE_METADATA=1)
 *   npm test           → fails when the committed file differs from what the code says
 *
 * Every public component whose `meta.llm` is true is included, with its props schema (host-supplied props
 * left out), its value schema, and an example taken from its `Default` story args.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';
import { describe, expect, it } from 'vitest';
import * as publicApi from '@/components';
import { ChangeEventSchema, ErrorEventSchema, type Category, type ComponentMeta, type Tier } from '@/contract';
import pkg from '../package.json';

type Component = {
  componentName: string;
  tier: Tier;
  category: Category;
  propsSchema: TSchema;
  valueSchema?: TSchema;
  meta: ComponentMeta;
};

type StoryModule = {
  default: { component?: Partial<Component>; args?: Record<string, unknown> };
  Default?: { args?: Record<string, unknown> };
};

// Vitest runs from the package root.
const OUTPUT = resolve(process.cwd(), 'schemas/chat-llm-metadata.json');
const TIER_ORDER: Tier[] = ['organism', 'molecule', 'atom'];

const stories = import.meta.glob<StoryModule>('../src/components/**/*.stories.tsx', { eager: true });

function isComponent(value: unknown): value is Component {
  return typeof value === 'function' && 'componentName' in value && 'propsSchema' in value;
}

/** Plain JSON: drops TypeBox's symbol keys and anything that isn't data. */
function plain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Remove props marked `x-host`, at any depth: the host fills them and the model must not set or see them. */
function withoutHostProps(schema: TSchema): TSchema {
  return strip(plain(schema)) as TSchema;
}

function strip(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(strip);
  if (!node || typeof node !== 'object') return node;
  const copy = { ...(node as Record<string, unknown>) };
  const properties = copy.properties as Record<string, Record<string, unknown>> | undefined;
  if (properties) {
    const hidden = Object.keys(properties).filter((key) => properties[key]?.['x-host'] === true);
    copy.properties = Object.fromEntries(
      Object.entries(properties)
        .filter(([key]) => !hidden.includes(key))
        .map(([key, value]) => [key, strip(value)]),
    );
    if (Array.isArray(copy.required))
      copy.required = (copy.required as string[]).filter((key) => !hidden.includes(key));
  }
  for (const key of ['items', 'anyOf', 'oneOf', 'allOf', 'additionalProperties', 'patternProperties']) {
    if (key in copy && key !== 'properties') {
      const value = copy[key];
      copy[key] =
        key === 'patternProperties' && value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, strip(v)]))
          : strip(value);
    }
  }
  return copy;
}

function exampleFor(component: Component): Record<string, unknown> | undefined {
  const module = Object.values(stories).find((m) => m.default.component?.componentName === component.componentName);
  if (!module) return undefined;
  const args = { ...module.default.args, ...module.Default?.args };
  const hostKeys = new Set(
    Object.entries((component.propsSchema as { properties?: Record<string, TSchema> }).properties ?? {})
      .filter(([, schema]) => schema['x-host'] === true)
      .map(([key]) => key),
  );
  return Object.fromEntries(
    Object.entries(args).filter(([key, value]) => typeof value !== 'function' && !hostKeys.has(key)),
  );
}

/*
 * This file is the model's only source on znode, so it must explain itself (research notes: docs/llm-metadata.md):
 * - `readMe` and `glossary` say what every key and term means: nothing is left for the model to guess;
 * - `output` gives the exact shape to emit and where it goes, so the model has no gap to fill with a format of its own;
 * - `rules` are imperative, each with an example, and name the props for what models tend to put in prose;
 * - `chooseComponent` indexes components by what you need, the question the model actually has;
 * - `examples` are complete cards for real requests, checked against the schemas so they never go stale;
 * - each component says when to use it, when not to (and what instead), and what it sends back.
 */
const READ_ME = {
  purpose:
    'You talk to the user through cards made of these components instead of plain text whenever you need an answer from them or want to show them a result. This file is everything you need: pick components here, fill their props exactly as their schemas say, and emit them in the `output` shape.',
  readInThisOrder: [
    '`glossary`: the words used everywhere in this file.',
    '`output`: what you emit.',
    '`rules`: how to fill props.',
    '`chooseComponent`: which component answers which need.',
    '`examples`: complete cards to copy the pattern from.',
    '`components`: one entry per component, with its full props schema.',
    '`guide` (top level): a one-line index of `components` for a quick scan.',
  ],
  componentKeys: {
    name: 'The value for `component` in your output.',
    tier: 'organism (a whole question or result, the main thing in a card), molecule (a richer field) or atom (a basic field or display piece).',
    category: '"field" sends an answer, "action" sends its value when pressed, "display" only shows data.',
    description: 'What the user sees and can do.',
    whenToUse: 'When to pick it.',
    whenNotToUse: 'When not to pick it, and what to use instead.',
    answer: 'What it sends back and what that means. Absent for display components, which send nothing.',
    propsSchema:
      'JSON Schema of `props`. It is strict: only the listed props are allowed, those in `required` must be set, and every prop has a `description` saying what goes in it.',
    valueSchema: 'JSON Schema of the answer, and of `props.value` when you fill an answer in.',
    example: 'Valid props for a typical use. Copy the pattern, not the data.',
  },
  ignore:
    '`contract.changeEvent` and `contract.errorEvent` describe events between components and the host. You never emit or receive them.',
};

const GLOSSARY = {
  host: 'The app that shows the chat (zoolander). It checks every entry you emit, renders it, draws the card around the entries, adds the submit button, uploads files and stores the answers.',
  card: 'One message to the user made of one or more entries. When it asks for answers, the host adds one submit button under them.',
  entry: 'One component in a card: `{ "component": <name>, "props": {...} }`.',
  answer:
    "What a field sends back, shaped like its `valueSchema`. The host stores it under the field's `fieldName` and passes it to you.",
  option: 'One choice in a list: `{ "value", "label", "description"?, "disabled"? }`. `value` is what you get back.',
};

const OUTPUT_FORMAT = {
  entry: '{ "component": <a `name` from `components`>, "props": { ... } }',
  card: 'The entries for one card, in the order the user should see them: `[entry, entry, ...]`. The host wraps them in its card format and, when the card asks for answers, adds the submit button.',
  never: [
    'Any other form format, e.g. `{ "inputs": [{ "name": "periodFrom", "type": "TEXT" }] }`.',
    'A submit, send or continue button: the host adds it.',
    "Props that are not in the component's `propsSchema`.",
  ],
};

const RULES = [
  "Use only the component names in `components`. `props` must be valid against that component's `propsSchema`, which is strict: a misspelt or made-up prop (`title` for `label`, `items` for `options`, `name` for `fieldName`) makes the host reject the entry.",
  'Ask for each answer you need with one entry, and send all the entries for one step together as one card.',
  'Choose the component by what you need, using `chooseComponent`, then check its `whenNotToUse`. A date or a period is never an Input, a document is always a FileUpload, a choice from known options is never free text.',
  'Every field and action needs a `fieldName`: camelCase, unique within the card, e.g. "sellerLedger". When the answer feeds a workflow input, use that input\'s name.',
  '`label` is only the question, in plain words, e.g. "Seller\'s ledger". Never put formats, limits or "(optional)" in it. Helper text goes in `description`.',
  'Put every limit you know in the component\'s own props, never only in your message or the label: allowed file types in `accept` (".xlsx,.xls,.csv"), file size in `maxSize` (bytes: 15 MB = 15728640), date bounds in `min` and `max`, text length in `maxLength`. The component shows these limits and enforces them.',
  'Dates are "YYYY-MM-DD" strings everywhere, in props and in answers.',
  'In `options`, `value` is a short stable key, e.g. "q1-fy27"; `label` is what the user reads, e.g. "Q1 FY27". You get the `value` back.',
  'Leave `value` out unless the user already answered or you know the answer for certain. Where the user picks from choices (radio, checkbox, drop-down, period), never preselect: set `value` only to a choice the user already made. Leave `disabled` out unless the schema description says otherwise. Use `readOnly` with `value` only to show an earlier answer again.',
  'Set `required: true` when the card cannot be submitted without this answer. Leave it out for optional answers instead of writing "(optional)".',
  'Use an organism for the main question or result of a card, and atoms and molecules for supporting fields. Prefer the smallest component that does the job.',
  "Read a component's `answer` before you use it. Some fields send a request rather than an answer, e.g. ReconciliationSummary sends the line whose rows the user wants to see.",
  'Never invent data the host supplies, such as saved credentials or download links: those props are left out of this file, and the host fills them.',
  'Write every text the user reads (labels, descriptions, options) in plain words, in the language of the conversation.',
];

/** What you need → the components that do it. The test checks every LLM-facing component appears here. */
const CHOOSE_COMPONENT: { need: string; use: string[]; how?: string }[] = [
  {
    need: 'Ask for a document or file',
    use: ['FileUpload'],
    how: 'One FileUpload per document. Set `accept`, `maxSize` and `upload` (the upload path you were given).',
  },
  { need: 'Ask for one date', use: ['DateField'] },
  {
    need: 'Ask for a period: a start and an end date',
    use: ['DateRangeFields', 'DateRange'],
    how: 'DateRangeFields for a plain from/to: one field, even when the workflow takes two inputs. DateRange when you can offer preset periods.',
  },
  { need: 'Ask for a short text, number, email address or time of day', use: ['Input'] },
  { need: 'Ask for a longer plain text: a note, a reason, instructions', use: ['Textarea'] },
  { need: 'Ask for formatted text', use: ['RichTextEditor'] },
  { need: 'Let the user check and edit an email before it is sent', use: ['EmailDraft'] },
  {
    need: 'Ask for one answer from known options',
    use: ['SingleSelect', 'Select', 'RadioGroup', 'SelectCombobox'],
    how: 'SingleSelect for the main question of a card. Select or RadioGroup beside other fields. SelectCombobox for dozens of options.',
  },
  {
    need: 'Ask for several answers from known options',
    use: ['CheckboxList', 'MultiSelect', 'Combobox'],
    how: 'CheckboxList for a short list. MultiSelect for a long or grouped list. Combobox when space is tight.',
  },
  { need: 'Ask yes or no, or for a consent', use: ['Checkbox'] },
  { need: 'Offer a one-click answer such as "Approve" or "Skip this step"', use: ['Button'] },
  { need: 'Let the user edit a list you propose', use: ['ListEditor'] },
  { need: 'Ask how rows of two files or ledgers are linked', use: ['MatchingRules'] },
  {
    need: 'Ask who receives something',
    use: ['RecipientInput', 'RecipientReview'],
    how: 'RecipientInput to type addresses. RecipientReview to untick people from a list you give.',
  },
  { need: 'Ask for credentials to sign in somewhere for the user', use: ['ConnectionForm'] },
  { need: 'Ask for a code a portal or bank sent the user', use: ['VerificationCode'] },
  { need: 'Show a sheet, or let the user correct tabular data', use: ['Spreadsheet'] },
  {
    need: 'Show a result the user can search, filter or open row by row',
    use: ['ResultsTable', 'FilterMenu', 'EvidencePanel'],
    how: 'ResultsTable for the result. EvidencePanel for the records behind one row the user opened. FilterMenu only for a filter on its own.',
  },
  { need: 'Show records to read', use: ['DataTable'] },
  {
    need: 'Show a reconciliation or a balance (the user can open the rows behind a line)',
    use: ['ReconciliationSummary', 'BalanceBreakdown'],
    how: 'ReconciliationSummary for two ledgers. BalanceBreakdown for one.',
  },
  { need: 'Show readings to compare before the user confirms', use: ['SummaryCards'] },
  {
    need: 'Show a list of points: findings, reasons, things to check',
    use: ['BulletList'],
    how: 'Bullets by default; `appearance: "numbered"` when the order matters. Each point is one text. For label and value pairs use ActivityDetails.',
  },
  {
    need: 'Show figures, facts, a plan or a status',
    use: ['SummaryMetrics', 'ActivityDetails', 'StepList', 'StatusBadge'],
    how: 'SummaryMetrics for up to four headline figures. ActivityDetails for label and value pairs. StepList for steps in order. StatusBadge for one status.',
  },
  {
    need: 'Show a file or a received email',
    use: ['FileAttachment', 'EmailMessage'],
    how: 'FileAttachment for a file: set `src` to the file link you were given, exactly; without one it shows only the name.',
  },
];

/** Complete cards for real requests, valid against the schemas (checked by the test). */
const EXAMPLES = [
  {
    request:
      "Start a ledger reconciliation. The workflow needs the seller's ledger and the buyer's ledger (Excel or CSV, up to 15 MB each) and the period as `periodFrom` and `periodTo`.",
    card: [
      {
        component: 'FileUpload',
        props: {
          fieldName: 'sellerLedger',
          label: "Seller's ledger",
          accept: '.xlsx,.xls,.csv',
          maxSize: 15728640,
          required: true,
          upload: { href: '/aiWorkflow/documents/upload', method: 'POST' },
        },
      },
      {
        component: 'FileUpload',
        props: {
          fieldName: 'buyerLedger',
          label: "Buyer's ledger",
          accept: '.xlsx,.xls,.csv',
          maxSize: 15728640,
          required: true,
          upload: { href: '/aiWorkflow/documents/upload', method: 'POST' },
        },
      },
      {
        component: 'DateRangeFields',
        props: {
          fieldName: 'period',
          label: 'Period to reconcile',
          startLabel: 'From',
          endLabel: 'To',
          required: true,
        },
      },
    ],
    why: 'Two documents are two FileUploads. The limits are in `accept` and `maxSize`, not in the labels. The period is one DateRangeFields: its answer `{ start, end }` gives `periodFrom` and `periodTo`.',
  },
  {
    request:
      'Both ledgers are read. Show what was read from each and ask how to match their rows before the reconciliation runs.',
    card: [
      {
        component: 'SummaryCards',
        props: {
          fieldName: 'ledgerReview',
          cards: [
            {
              value: 'seller',
              label: 'Valyx (seller)',
              description: 'seller-ledger.xlsx',
              lines: [
                { label: 'Rows', value: '1,817' },
                { label: 'Period', value: '1 Apr 2026 – 30 Sep 2026' },
                { label: 'Closing balance', value: '₹2,60,000.00' },
              ],
              actionLabel: 'Review seller ledger',
            },
            {
              value: 'buyer',
              label: 'Apex (buyer)',
              description: 'buyer-ledger.xlsx',
              lines: [
                { label: 'Rows', value: '1,764' },
                { label: 'Period', value: '1 Apr 2026 – 30 Sep 2026' },
                { label: 'Closing balance', value: '₹1,37,000.00' },
              ],
              actionLabel: 'Review buyer ledger',
            },
          ],
        },
      },
      {
        component: 'SingleSelect',
        props: {
          fieldName: 'matchingStrategy',
          label: 'How should I match the rows?',
          required: true,
          options: [
            {
              value: 'document-number',
              label: 'By document number',
              description: 'Best when both sides quote the invoice number.',
            },
            {
              value: 'amount-and-date',
              label: 'By amount and date',
              description: 'For entries without a shared number.',
            },
          ],
        },
      },
    ],
    why: 'SummaryCards shows the readings; a press on its button asks to see a ledger, it is not the answer. The one question is a SingleSelect, the organism of the card. Each option has a short `value` and a plain `label`.',
  },
];

function buildMetadata() {
  const components = Object.values(publicApi)
    .filter(isComponent)
    .filter((component) => component.meta.llm)
    .sort(
      (a, b) =>
        TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) || a.componentName.localeCompare(b.componentName),
    );

  return {
    $comment: 'Generated from the component code by scripts/llm-metadata.test.ts. Do not edit; run `npm run metadata`.',
    package: pkg.name,
    version: pkg.version,
    contract: {
      readMe: READ_ME,
      glossary: GLOSSARY,
      output: OUTPUT_FORMAT,
      rules: RULES,
      chooseComponent: CHOOSE_COMPONENT,
      examples: EXAMPLES,
      changeEvent: plain(ChangeEventSchema),
      errorEvent: plain(ErrorEventSchema),
    },
    guide: components.map((component) => ({
      component: component.componentName,
      whenToUse: component.meta.whenToUse ?? component.meta.description,
    })),
    components: components.map((component) => ({
      name: component.componentName,
      tier: component.tier,
      category: component.category,
      description: component.meta.description,
      whenToUse: component.meta.whenToUse,
      whenNotToUse: component.meta.whenNotToUse,
      answer: component.meta.answer,
      propsSchema: withoutHostProps(component.propsSchema),
      valueSchema: component.valueSchema ? plain(component.valueSchema) : undefined,
      example: exampleFor(component),
    })),
  };
}

/** Paths of object properties with no `description`, at any depth: each one is a prop the model has to guess. */
function undescribed(node: unknown, path = ''): string[] {
  if (Array.isArray(node)) return node.flatMap((item, i) => undescribed(item, `${path}[${i}]`));
  if (!node || typeof node !== 'object') return [];
  const schema = node as Record<string, unknown>;
  const found: string[] = [];
  const properties = schema.properties as Record<string, Record<string, unknown>> | undefined;
  for (const [key, child] of Object.entries(properties ?? {})) {
    if (typeof child.description !== 'string' || !child.description.trim()) found.push(`${path}.${key}`);
    found.push(...undescribed(child, `${path}.${key}`));
  }
  for (const key of ['items', 'anyOf', 'oneOf', 'allOf', 'additionalProperties']) {
    if (key in schema) found.push(...undescribed(schema[key], `${path}${key === 'items' ? '[]' : `/${key}`}`));
  }
  return found;
}

describe('LLM metadata', () => {
  const metadata = buildMetadata();
  const text = `${JSON.stringify(metadata, null, 2)}\n`;

  it('covers every LLM-facing component, each with an example', () => {
    expect(metadata.components.length).toBeGreaterThan(0);
    for (const component of metadata.components) expect(component.example, component.name).toBeDefined();
  });

  it('lists every LLM-facing component in chooseComponent, and only those', () => {
    const names = new Set(metadata.components.map((component) => component.name));
    const listed = new Set(CHOOSE_COMPONENT.flatMap((row) => row.use));
    for (const name of listed) expect(names, `chooseComponent names ${name}`).toContain(name);
    for (const name of names) expect(listed, `${name} is missing from chooseComponent`).toContain(name);
  });

  it('has examples that are valid against the components they use', () => {
    const byName = new Map(
      Object.values(publicApi)
        .filter(isComponent)
        .map((component) => [component.componentName, component]),
    );
    for (const example of EXAMPLES)
      for (const entry of example.card) {
        const component = byName.get(entry.component);
        expect(component?.meta.llm, `${entry.component} is LLM-facing`).toBe(true);
        expect([...Value.Errors(component!.propsSchema, entry.props)], entry.component).toEqual([]);
      }
  });

  it('says when not to use each component, and what fields and actions send back', () => {
    for (const component of metadata.components) {
      expect(component.whenToUse?.trim(), `${component.name}.whenToUse`).toBeTruthy();
      expect(component.whenNotToUse?.trim(), `${component.name}.whenNotToUse`).toBeTruthy();
      if (component.category === 'display') expect(component.answer, `${component.name} sends nothing`).toBeUndefined();
      else expect(component.answer?.trim(), `${component.name}.answer`).toBeTruthy();
    }
  });

  it('describes every prop the model can set', () => {
    const missing = metadata.components.flatMap((component) =>
      undescribed(component.propsSchema).map((path) => `${component.name}${path}`),
    );
    expect(missing).toEqual([]);
  });

  it('leaves host-supplied props out', () => {
    expect(text).not.toContain('"x-host"');
  });

  it('matches schemas/chat-llm-metadata.json (run `npm run metadata` after changing a schema or meta)', () => {
    if (process.env.UPDATE_METADATA) writeFileSync(OUTPUT, text);
    expect(readFileSync(OUTPUT, 'utf8')).toBe(text);
  });
});
