import { useId, useState } from 'react';
import { ChoiceOptionsList, type ChoiceListItem } from '@/components/molecules/ChoiceOptionsList';
import { FieldFrame, defineComponent } from '@/contract';
import { numberShortcutHint } from '@/lib/optionShortcuts';
import {
  SingleSelectPropsSchema,
  SingleSelectValueSchema,
  singleSelectMeta,
  type SingleSelectProps,
} from './SingleSelect.schema';

/** What the user has picked: one of the options, or their own text. */
type Choice = { kind: 'option'; value: string } | { kind: 'other'; text: string } | null;

function initialChoice({ value, options, allowOther }: SingleSelectProps): Choice {
  if (value === undefined || value === '') return null;
  if (options.some((option) => option.value === value)) return { kind: 'option', value };
  return allowOther ? { kind: 'other', text: value } : null;
}

/** One answer from a short list of options, with an optional free-text "Other". */
export const SingleSelect = defineComponent({
  name: 'SingleSelect',
  tier: 'organism',
  category: 'field',
  propsSchema: SingleSelectPropsSchema,
  valueSchema: SingleSelectValueSchema,
  meta: singleSelectMeta,
  render: function SingleSelectView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      options,
      allowOther = false,
      otherLabel = 'Other',
      otherPlaceholder = 'Other',
      showShortcuts = true,
    } = props;
    const id = useId();
    const [choice, setChoice] = useState<Choice>(() => initialChoice(props));
    const [otherText, setOtherText] = useState(choice?.kind === 'other' ? choice.text : '');

    const labelId = label ? `${id}-label` : undefined;
    const descriptionIds =
      [description && `${id}-description`, showShortcuts && `${id}-shortcuts`].filter(Boolean).join(' ') || undefined;

    const items: ChoiceListItem[] = options.map((option, index) => ({
      kind: 'preset',
      id: option.value,
      label: option.label,
      description: option.description,
      disabled: option.disabled,
      shortcut: showShortcuts ? index + 1 : undefined,
      selected: choice?.kind === 'option' && choice.value === option.value,
      onSelect: () => {
        setChoice({ kind: 'option', value: option.value });
        ctx.emit(option.value, 'commit');
      },
    }));

    if (allowOther) {
      items.push({
        kind: 'text',
        id: 'other',
        label: otherLabel,
        placeholder: otherPlaceholder,
        shortcut: showShortcuts ? options.length + 1 : undefined,
        value: otherText,
        selected: choice?.kind === 'other' && choice.text.trim() !== '',
        onChange: (text) => {
          setOtherText(text);
          setChoice({ kind: 'other', text });
          ctx.emit(text, 'input');
        },
        onCommit: (text) => ctx.emit(text, 'commit'),
      });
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
        {showShortcuts && (
          <p id={`${id}-shortcuts`} className="sr-only">
            {numberShortcutHint}
          </p>
        )}
        <ChoiceOptionsList
          selectable
          numberShortcuts={showShortcuts}
          items={items}
          labelledBy={labelId}
          describedBy={descriptionIds}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
        />
      </FieldFrame>
    );
  },
});
