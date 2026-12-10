import { HugeiconsIcon } from '@hugeicons/react';
import { Delete02Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useRef, useState } from 'react';
import { ButtonBase } from '@/components/atoms/Button/ButtonBase';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import {
  ListEditorPropsSchema,
  ListEditorValueSchema,
  listEditorMeta,
  type ListEditorProps,
} from './ListEditor.schema';

const DEFAULT_MAX = 20;

type Item = { key: number; text: string };

/** The index of an earlier item with the same text, ignoring case and outer spaces, or -1. */
function firstCopy(texts: string[], index: number) {
  const wanted = texts[index].trim().toLowerCase();
  return wanted ? texts.findIndex((text, i) => i < index && text.trim().toLowerCase() === wanted) : -1;
}

function listIssues(value: string[], { itemLabel = 'Item', minItems = 0 }: ListEditorProps): ValueIssue[] {
  const issues: ValueIssue[] = [];
  value.forEach((text, index) => {
    if (!text.trim()) issues.push({ path: `/${index}`, message: `${itemLabel} ${index + 1} is empty.` });
    const copy = firstCopy(value, index);
    if (copy >= 0)
      issues.push({ path: `/${index}`, message: `${itemLabel} ${index + 1} repeats ${itemLabel} ${copy + 1}.` });
  });
  if (value.length < minItems) issues.push({ path: '/', message: `Add at least ${minItems} items.` });
  return issues;
}

/**
 * Design repo "Edit difference categories": a 14/20 label above a 36px field per item, a 36px delete button at the
 * end of each, 12px between items, and an add button under them. Typing sends `input`; leaving a field, adding and
 * deleting send `commit`.
 */
export const ListEditor = defineComponent({
  name: 'ListEditor',
  tier: 'molecule',
  category: 'field',
  propsSchema: ListEditorPropsSchema,
  valueSchema: ListEditorValueSchema,
  meta: listEditorMeta,
  isEmpty: (value) => !value.some((text) => text.trim()),
  validateValue: listIssues,
  render: function ListEditorView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      itemLabel = 'Item',
      addLabel = 'Add item',
      placeholder,
      minItems = 0,
      maxItems = DEFAULT_MAX,
    } = props;
    const id = useId();
    const nextKey = useRef(0);
    const [items, setItems] = useState<Item[]>(() =>
      (props.value ?? []).map((text) => ({ key: nextKey.current++, text })),
    );
    const committed = useRef(items.map((item) => item.text).join('\n'));
    const inputs = useRef(new Map<number, HTMLInputElement>());
    const addButton = useRef<HTMLButtonElement>(null);
    const editable = !disabled && !readOnly;
    const texts = items.map((item) => item.text);

    function emit(next: Item[], trigger: 'input' | 'commit') {
      const value = next.map((item) => item.text);
      if (trigger === 'commit') committed.current = value.join('\n');
      ctx.emit(value, trigger);
    }

    function update(next: Item[], trigger: 'input' | 'commit') {
      setItems(next);
      emit(next, trigger);
    }

    function add() {
      const key = nextKey.current++;
      update([...items, { key, text: '' }], 'commit');
      requestAnimationFrame(() => inputs.current.get(key)?.focus());
    }

    function remove(index: number) {
      update(
        items.filter((_, i) => i !== index),
        'commit',
      );
      requestAnimationFrame(() => addButton.current?.focus({ preventScroll: true }));
    }

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <div
          role="group"
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          className="flex min-w-0 flex-col items-start gap-3"
        >
          {items.length > 0 && (
            <ol className="flex w-full min-w-0 flex-col gap-3">
              {items.map((item, index) => {
                const inputId = `${id}-${item.key}`;
                const copy = firstCopy(texts, index);
                return (
                  <li key={item.key} className="flex min-w-0 items-end gap-2">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <label htmlFor={inputId} className="text-p-sm text-foreground">
                        {itemLabel} {index + 1}
                      </label>
                      <InputBase
                        ref={(node) => {
                          if (node) inputs.current.set(item.key, node);
                          else inputs.current.delete(item.key);
                        }}
                        id={inputId}
                        className="h-9"
                        value={item.text}
                        placeholder={placeholder}
                        disabled={disabled}
                        readOnly={readOnly}
                        aria-invalid={copy >= 0 || undefined}
                        aria-describedby={copy >= 0 ? `${inputId}-error` : undefined}
                        onChange={(event) => {
                          const text = event.currentTarget.value;
                          update(
                            items.map((other) => (other.key === item.key ? { ...other, text } : other)),
                            'input',
                          );
                        }}
                        onBlur={() => {
                          if (committed.current !== texts.join('\n')) emit(items, 'commit');
                        }}
                      />
                      {copy >= 0 && (
                        <p id={`${inputId}-error`} className="text-p-xs text-danger-600">
                          Repeats {itemLabel} {copy + 1}.
                        </p>
                      )}
                    </div>
                    {!readOnly && (
                      <ButtonBase
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9 text-neutral-600"
                        disabled={!editable || items.length <= minItems}
                        aria-label={`Delete ${itemLabel} ${index + 1}`}
                        title={`Delete ${itemLabel} ${index + 1}`}
                        onClick={() => remove(index)}
                      >
                        <HugeiconsIcon icon={Delete02Icon} size={16} aria-hidden="true" />
                      </ButtonBase>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
          {!readOnly && (
            <ButtonBase
              ref={addButton}
              type="button"
              variant="secondary"
              disabled={disabled || items.length >= maxItems}
              onClick={add}
            >
              {addLabel}
            </ButtonBase>
          )}
        </div>
      </FieldFrame>
    );
  },
});
