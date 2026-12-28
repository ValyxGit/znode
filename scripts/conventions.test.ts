/**
 * Conventions every component must follow (docs/restructure-plan.md, "The single component contract").
 * Checked from the source text and the attached schemas, so a new component cannot drift from the contract.
 */
import type { TSchema } from '@sinclair/typebox';
import { describe, expect, it } from 'vitest';
import * as publicApi from '@/components';

const sources = import.meta.glob<string>(['../src/**/*.{ts,tsx}', '../.storybook/**/*.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

type TierFolder = 'atoms' | 'molecules' | 'organisms';

/** Layout parts: composed in code, no JSON contract (approved at the Phase 5 review). */
const PARTS = new Set(['ChatCardSurface', 'ChoiceOptionsList', 'Command', 'DataTableBase', 'Popover', 'SidePanel']);

/** Which tiers a tier may import from. */
const ALLOWED_IMPORTS: Record<TierFolder, TierFolder[]> = {
  atoms: [],
  molecules: ['atoms'],
  organisms: ['atoms', 'molecules'],
};

/** Naming table: banned prop name → what to use instead. */
const BANNED_PROPS: Record<string, string> = {
  blockId: 'fieldName',
  title: 'label',
  heading: 'label',
  legend: 'label',
  footerHint: 'description',
  subLabel: 'description',
  presets: 'options',
  slots: 'options',
  selectedIds: 'value',
  draft: 'value',
  checked: 'value',
  stagedName: 'value',
  otherOptionLabel: 'otherLabel',
  items: 'options',
};

/** `items` holds label–value pairs (ActivityDetails) or points of text (BulletList) here, not choices. */
const BANNED_PROP_EXCEPTIONS: Record<string, string[]> = {
  ActivityDetails: ['items'],
  BulletList: ['items'],
};

type Folder = { tier: TierFolder; name: string; files: Record<string, string> };

function componentFolders(): Folder[] {
  const folders = new Map<string, Folder>();
  for (const [path, text] of Object.entries(sources)) {
    const match = /\/src\/components\/(atoms|molecules|organisms)\/([^/]+)\/([^/]+)$/.exec(path);
    if (!match) continue;
    const [, tier, name, file] = match as unknown as [string, TierFolder, string, string];
    const folder = folders.get(name) ?? { tier, name, files: {} };
    folder.files[file] = text;
    folders.set(name, folder);
  }
  return [...folders.values()];
}

function importsOf(text: string): string[] {
  return [...text.matchAll(/(?:import|export)[^'"]*?from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
}

function propertyKeys(schema: unknown, out = new Set<string>()): Set<string> {
  if (!schema || typeof schema !== 'object') return out;
  const node = schema as { properties?: Record<string, unknown>; [key: string]: unknown };
  if (node.properties) for (const key of Object.keys(node.properties)) out.add(key);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((child) => propertyKeys(child, out));
    else if (value && typeof value === 'object') propertyKeys(value, out);
  }
  return out;
}

const folders = componentFolders();
const components = Object.values(publicApi).filter(
  (value): value is typeof value & { componentName: string; propsSchema: TSchema } =>
    typeof value === 'function' && 'componentName' in value,
);

describe('source rules', () => {
  it.each(Object.entries(sources))('%s has no zod or @/primitives import', (_path, text) => {
    const imports = importsOf(text);
    expect(imports.filter((source) => source === 'zod' || source.startsWith('zod/'))).toEqual([]);
    expect(imports.filter((source) => source.startsWith('@/primitives'))).toEqual([]);
  });

  it('no legacy callbacks remain', () => {
    const legacy = /\b(onAnswer|onOther|onDirtyChange|registerCommit|InteractionCardSpec|onSelectedChange)\b/;
    const offenders = Object.entries(sources)
      .filter(([path, text]) => !path.endsWith('conventions.test.ts') && legacy.test(text))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });
});

describe.each(folders)('$tier/$name', ({ tier, name, files }) => {
  const part = PARTS.has(name);

  it('imports only from lower tiers', () => {
    const offenders: string[] = [];
    for (const [file, text] of Object.entries(files)) {
      for (const source of importsOf(text)) {
        const cross = /^@\/components\/(atoms|molecules|organisms)\/([^/]+)/.exec(source);
        if (cross) {
          const [, otherTier, otherName] = cross as unknown as [string, TierFolder, string];
          if (otherName !== name && !ALLOWED_IMPORTS[tier].includes(otherTier)) offenders.push(`${file}: ${source}`);
        }
        if (source.startsWith('../')) offenders.push(`${file}: ${source} (use @/components/<tier>/<Name>)`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it.skipIf(part)('has the standard files', () => {
    for (const suffix of ['.tsx', '.schema.ts', '.stories.tsx', '.test.tsx'])
      expect(files).toHaveProperty(name + suffix);
    expect(files).toHaveProperty('index.ts');
  });

  it.skipIf(part)('is built with defineComponent', () => {
    expect(files[`${name}.tsx`]).toMatch(new RegExp(`export const ${name} = defineComponent\\(`));
    expect(files[`${name}.tsx`]).toContain(`name: '${name}'`);
    expect(files[`${name}.tsx`]).toContain(`tier: '${tier.slice(0, -1)}'`);
  });
});

describe.each(components)('$componentName props', (component) => {
  const keys = propertyKeys(component.propsSchema);

  it('use the naming table', () => {
    const allowed = BANNED_PROP_EXCEPTIONS[component.componentName] ?? [];
    const offenders = [...keys]
      .filter((key) => key in BANNED_PROPS && !allowed.includes(key))
      .map((key) => `${key} → ${BANNED_PROPS[key]}`);
    expect(offenders).toEqual([]);
  });

  it('declare no callbacks (only onChange and onError, added by defineComponent)', () => {
    expect([...keys].filter((key) => /^on[A-Z]/.test(key))).toEqual([]);
  });
});
