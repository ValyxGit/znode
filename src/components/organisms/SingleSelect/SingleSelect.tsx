import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, Tick01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import { ChoiceOptionsList, type ChoiceListItem } from '@/components/molecules/ChoiceOptionsList';
import { FieldFrame, defineComponent } from '@/contract';
import { cardIcons } from '@/lib/icons';
import { numberShortcutHint } from '@/lib/optionShortcuts';
import { moveRadioSelection } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';
import {
  SingleSelectPropsSchema,
  SingleSelectValueSchema,
  singleSelectMeta,
  type SingleSelectProps,
} from './SingleSelect.schema';

type CardOption = SingleSelectProps['options'][number];

/**
 * One option drawn as a card (Figma "Source option"): 66px with a description, a 16px icon,
 * a 14/16 medium label over a 12/20 description and a trailing chevron, 8px apart.
 */
function OptionCard({
  option,
  selected,
  focusable,
  disabled,
  onSelect,
}: {
  option: CardOption;
  selected: boolean;
  focusable: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={focusable ? 0 : -1}
      disabled={disabled || option.disabled}
      data-selected={selected || undefined}
      onClick={onSelect}
      onKeyDown={moveRadioSelection}
      className={cn(
        'flex w-full cursor-pointer items-center gap-3 rounded-control border border-border bg-background p-3 text-left outline-none transition-colors',
        'hover:bg-neutral-50 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-muted',
        selected && 'border-brand-500 bg-brand-50 hover:bg-brand-50 dark:bg-muted',
      )}
    >
      {option.icon && (
        <HugeiconsIcon
          icon={cardIcons[option.icon]}
          size={16}
          aria-hidden="true"
          className="mb-auto mt-0.5 shrink-0 text-neutral-700 dark:text-foreground"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-p-sm font-medium leading-4 text-neutral-700 dark:text-foreground">
          {option.label}
        </span>
        {option.description && <span className="mt-1 block text-p-xs text-muted-foreground">{option.description}</span>}
      </span>
      <HugeiconsIcon
        icon={selected ? Tick01Icon : ArrowRight01Icon}
        size={16}
        aria-hidden="true"
        className={cn('shrink-0', selected ? 'text-brand-600' : 'text-neutral-500')}
      />
    </button>
  );
}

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
      showShortcuts: showShortcutsProp = true,
      appearance = 'list',
    } = props;
    // Cards carry an icon instead of a number, so they have no number keys.
    const showShortcuts = appearance === 'list' && showShortcutsProp;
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
        {appearance === 'cards' ? (
          <div
            role="radiogroup"
            aria-labelledby={labelId}
            aria-describedby={descriptionIds}
            aria-required={required || undefined}
            aria-readonly={readOnly || undefined}
            className="space-y-2"
          >
            {options.map((option) => {
              const isSelected = choice?.kind === 'option' && choice.value === option.value;
              const firstEnabled = options.find((o) => !o.disabled);
              const anySelected = options.some((o) => choice?.kind === 'option' && choice.value === o.value);
              return (
                <OptionCard
                  key={option.value}
                  option={option}
                  selected={isSelected}
                  focusable={anySelected ? isSelected : option === firstEnabled}
                  disabled={disabled}
                  onSelect={() => {
                    if (readOnly) return;
                    setChoice({ kind: 'option', value: option.value });
                    ctx.emit(option.value, 'commit');
                  }}
                />
              );
            })}
          </div>
        ) : (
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
        )}
      </FieldFrame>
    );
  },
});
