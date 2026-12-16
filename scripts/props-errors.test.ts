/**
 * Every component, checked the same way against what the agent's JSON can get wrong (docs/component-contract.md,
 * "Events out"): a missing required prop, a wrong type, an unknown prop. Each one must report exactly one
 * `onError` with `kind: 'props'`, the failing prop's path and a message a person can act on, render nothing and
 * never throw. The valid `Default` story args must report nothing.
 */
import { createElement } from 'react';
import type { TObject, TSchema } from '@sinclair/typebox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

type Component = ((props: Record<string, unknown>) => unknown) & {
  componentName: string;
  propsSchema: TObject;
};

type StoryModule = {
  default: { component?: Partial<Component>; args?: Record<string, unknown> };
  Default?: { args?: Record<string, unknown> };
};

const indexes = import.meta.glob<Record<string, unknown>>('../src/components/**/index.ts', { eager: true });
const stories = import.meta.glob<StoryModule>('../src/components/**/*.stories.tsx', { eager: true });

const components = new Map<string, Component>();
for (const module of Object.values(indexes))
  for (const value of Object.values(module))
    if (typeof value === 'function' && 'componentName' in value && 'propsSchema' in value)
      components.set((value as Component).componentName, value as Component);

function defaultArgs(name: string): Record<string, unknown> {
  const module = Object.values(stories).find((m) => m.default.component?.componentName === name);
  const args = { ...module?.default.args, ...module?.Default?.args };
  return Object.fromEntries(Object.entries(args).filter(([, value]) => typeof value !== 'function'));
}

function mount(component: Component, props: Record<string, unknown>) {
  const onError = vi.fn();
  const onChange = vi.fn();
  const { container } = render(createElement(component as never, { ...props, onError, onChange }));
  return { container, onError, onChange };
}

/** One props error, nothing rendered, and a sentence rather than TypeBox's "Expected …" wording. */
function expectPropsError(result: ReturnType<typeof mount>, path: string, mentions: string) {
  expect(result.container).toBeEmptyDOMElement();
  expect(result.onChange).not.toHaveBeenCalled();
  expect(result.onError).toHaveBeenCalledTimes(1);
  const event = result.onError.mock.calls[0]![0] as { kind: string; path: string; message: string };
  expect(event).toMatchObject({ kind: 'props', path });
  expect(event.message).toContain(`"${mentions}"`);
  expect(event.message).not.toMatch(/^Expected |^Unexpected property$/);
  expect(event.message).toMatch(/\.$/);
}

function wrongValue(schema: TSchema): unknown {
  return schema.type === 'number' || schema.type === 'integer' ? 'not a number' : 12345;
}

afterEach(cleanup);

it('finds the components', () => {
  expect(components.size).toBeGreaterThan(40);
});

describe.each([...components].sort(([a], [b]) => a.localeCompare(b)))('%s', (name, component) => {
  const schema = component.propsSchema;
  const required = schema.required ?? [];
  const args = defaultArgs(name);

  it('reports nothing for its Default story args', () => {
    const { onError } = mount(component, args);
    expect(onError).not.toHaveBeenCalled();
  });

  it.each(required)('reports a missing "%s" without throwing', (key) => {
    const { [key]: _removed, ...rest } = args;
    expectPropsError(mount(component, rest), `/${key}`, key);
  });

  it.each(required)('reports a wrong type for "%s"', (key) => {
    expectPropsError(mount(component, { ...args, [key]: wrongValue(schema.properties[key]!) }), `/${key}`, key);
  });

  it('reports an unknown prop and names it', () => {
    const result = mount(component, { ...args, notAProp: true });
    expectPropsError(result, '/notAProp', 'notAProp');
    expect(result.onError.mock.calls[0]![0].message).toMatch(/^Unknown prop "notAProp"\. Allowed: /);
  });
});
