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
      summary:
        'Each entry is one component the host (zoolander) can render from JSON: `{ "component": name, "props": {...} }`. Props are plain JSON valid against `propsSchema`; unknown props are rejected. The host owns the card, the submit and storing answers.',
      rules: [
        'Every field takes a `fieldName` (unique within the card): the key the answer is stored under.',
        'Use `label` for the question, `description` for helper text, `options` for choices ({ value, label, description?, disabled? }).',
        '`value` is only the initial value; leave it out unless the user answered before.',
        'Set `required: true` when the card cannot be submitted without this answer.',
        'Pick the smallest component that asks the question: an organism for the main question of a card, atoms and molecules for supporting fields.',
        'Never invent host-supplied data (saved credentials, contacts the host has not given you).',
      ],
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
      propsSchema: withoutHostProps(component.propsSchema),
      valueSchema: component.valueSchema ? plain(component.valueSchema) : undefined,
      example: exampleFor(component),
    })),
  };
}

describe('LLM metadata', () => {
  const metadata = buildMetadata();
  const text = `${JSON.stringify(metadata, null, 2)}\n`;

  it('covers every LLM-facing component, each with an example', () => {
    expect(metadata.components.length).toBeGreaterThan(0);
    for (const component of metadata.components) expect(component.example, component.name).toBeDefined();
  });

  it('leaves host-supplied props out', () => {
    expect(text).not.toContain('"x-host"');
  });

  it('matches schemas/chat-llm-metadata.json (run `npm run metadata` after changing a schema or meta)', () => {
    if (process.env.UPDATE_METADATA) writeFileSync(OUTPUT, text);
    expect(readFileSync(OUTPUT, 'utf8')).toBe(text);
  });
});
