/**
 * The user makes every choice (docs/component-contract.md, "Props in"): a component with choices starts with none
 * picked unless its JSON has a `value`, sends nothing by itself, and its schema tells the model not to preselect.
 */
import { createElement } from 'react';
import type { TObject } from '@sinclair/typebox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as publicApi from '@/components';

const CHOICES = [
  'Checkbox',
  'CheckboxList',
  'Combobox',
  'ConnectionForm',
  'DateRange',
  'MultiSelect',
  'RadioGroup',
  'Select',
  'SelectCombobox',
  'SingleSelect',
] as const;

type StoryModule = {
  default: { component?: { componentName?: string }; args?: Record<string, unknown> };
  Default?: { args?: Record<string, unknown> };
};
const stories = Object.values(import.meta.glob<StoryModule>('../src/components/**/*.stories.tsx', { eager: true }));

/** Tabs are left out: MultiSelect's "Items" tab is a view, not an answer. */
const PICKED = ':checked, [aria-checked="true"], [aria-selected="true"]:not([role="tab"]), [data-state="checked"]';

afterEach(cleanup);

describe.each(CHOICES)('%s', (name) => {
  const component = publicApi[name] as unknown as { propsSchema: TObject };
  const story = stories.find((module) => module.default.component?.componentName === name);
  const args = { ...story?.default.args, ...story?.Default?.args };

  it('starts with nothing picked and sends nothing by itself', () => {
    expect(args).not.toHaveProperty('value');
    const onChange = vi.fn();
    const onError = vi.fn();
    const { container } = render(createElement(component as never, { ...args, onChange, onError }));
    expect(container).not.toBeEmptyDOMElement();
    expect([...container.querySelectorAll(PICKED)]).toEqual([]);
    expect(onChange).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('tells the model not to preselect (choiceFieldProps)', () => {
    expect(component.propsSchema.properties.value?.description).toContain('Never preselect');
  });
});
