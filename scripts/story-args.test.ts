/**
 * Shared story check (docs/restructure-plan.md, "Storybook"):
 * - every story's args are valid props for its component (checked against the attached `propsSchema`);
 * - a story tagged `invalid-props` must have invalid args, so it really exercises `onError`;
 * - each component has the stories its category requires.
 */
import type { TSchema } from '@sinclair/typebox';
import { Value } from '@sinclair/typebox/value';
import { describe, expect, it } from 'vitest';
import type { Category } from '@/contract';

type StoryLike = { args?: Record<string, unknown>; tags?: string[] };
type StoryModule = {
  default: StoryLike & {
    component?: { propsSchema?: TSchema; componentName?: string; category?: Category };
  };
} & Record<string, unknown>;

const modules = import.meta.glob<StoryModule>('../src/components/**/*.stories.tsx', { eager: true });

const REQUIRED_STORIES: Record<Category, string[]> = {
  field: ['Default', 'WithValue', 'Required', 'Disabled', 'ReadOnly', 'InvalidProps'],
  action: ['Default', 'Disabled', 'InvalidProps'],
  display: ['Default', 'InvalidProps'],
};

function dataArgs(args: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(args).filter(([, value]) => typeof value !== 'function'));
}

it('finds story files', () => {
  expect(Object.keys(modules).length).toBeGreaterThan(0);
});

describe.each(Object.entries(modules))('%s', (_file, module) => {
  const meta = module.default;
  const component = meta.component;
  const stories = Object.entries(module).filter(([name]) => name !== 'default') as [string, StoryLike][];

  it('renders a component built with defineComponent', () => {
    expect(component?.propsSchema, 'meta.component must come from defineComponent').toBeDefined();
  });

  it('has the stories its category requires', () => {
    const names = stories.map(([name]) => name);
    for (const required of REQUIRED_STORIES[component?.category ?? 'display']) expect(names).toContain(required);
  });

  it.each(stories)('%s args match the props schema', (_name, story) => {
    const schema = component!.propsSchema!;
    const args = dataArgs({ ...meta.args, ...story.args });
    const errors = [...Value.Errors(schema, args)].map((e) => `${e.path || '/'}: ${e.message}`);
    if (story.tags?.includes('invalid-props'))
      expect(errors, 'an InvalidProps story needs invalid args').not.toEqual([]);
    else expect(errors).toEqual([]);
  });
});
