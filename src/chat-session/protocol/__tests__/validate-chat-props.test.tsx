import { Type } from '@sinclair/typebox';
import { describe, expect, it, vi } from 'vitest';
import { ChatPropsValidationError } from '../ChatPropsValidationError';
import { validateChatProps } from '../validateChatProps';

const TestSchema = Type.Object({
  title: Type.String(),
});

describe('validateChatProps diagnostics', () => {
  it('throws ChatPropsValidationError without diagnostics', () => {
    expect(() => validateChatProps(TestSchema, {}, 'ChoiceList', TestSchema)).toThrow(ChatPropsValidationError);
    expect(() => validateChatProps(TestSchema, {}, 'ChoiceList', TestSchema)).toThrow(/\[ChoiceList\]/);
  });

  it('reports to onComponentError then throws with component chain', () => {
    const onComponentError = vi.fn();

    expect(() =>
      validateChatProps(TestSchema, {}, 'MultiSelectList', TestSchema, {
        blockId: 'block-1',
        componentChain: ['TabbedMultiSelect', 'ScopedSearchCheckboxList'],
        onComponentError,
      }),
    ).toThrow(ChatPropsValidationError);

    expect(onComponentError).toHaveBeenCalledTimes(1);
    const error = onComponentError.mock.calls[0]![0] as ChatPropsValidationError;
    expect(error.componentChain).toEqual(['TabbedMultiSelect', 'ScopedSearchCheckboxList', 'MultiSelectList']);
    expect(error.blockId).toBe('block-1');
    expect(error.toJSON().componentChain).toEqual(error.componentChain);
  });
});
