import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, Search01Icon, Tick01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import { InputBase } from '@/components/atoms/Input';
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

/**
 * One option as a radio card (Figma "Reconciliation options"): 12px radius and padding, a 16px radio 12px
 * before a 14/20 label with a 13/18 description 4px under it. Chosen: brand border on brand-50.
 */
function RadioCard({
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
        'flex w-full cursor-pointer items-start gap-3 rounded-tile border border-border bg-background p-3 text-left outline-none transition-colors',
        'hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-muted',
        selected && 'border-brand-500 bg-brand-50 hover:bg-brand-50 dark:bg-muted',
      )}
    >
      {/* Chosen: a brand ring, a 2px white ring, then an 8px brand dot. */}
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 flex size-4 shrink-0 rounded-full border',
          selected ? 'border-brand-500 bg-brand-500 p-px' : 'border-border bg-background',
        )}
      >
        {selected && <span className="size-full rounded-full border-2 border-white bg-brand-500" />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-p-sm text-foreground">{option.label}</span>
        {option.description && (
          <span className="text-[13px] leading-[18px] text-muted-foreground">{option.description}</span>
        )}
      </span>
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
      allowSearch = false,
      searchPlaceholder = 'Search',
    } = props;
    // Cards carry an icon or a radio instead of a number, and a search box takes the digits, so neither has number keys.
    const showShortcuts = appearance === 'list' && showShortcutsProp && !allowSearch;
    const id = useId();
    const [choice, setChoice] = useState<Choice>(() => initialChoice(props));
    const [otherText, setOtherText] = useState(choice?.kind === 'other' ? choice.text : '');
    const [query, setQuery] = useState('');
    const search = allowSearch && appearance === 'list' ? query.trim().toLowerCase() : '';
    const visibleOptions = search
      ? options.filter((option) =>
          `${option.label} ${option.description ?? ''} ${option.value}`.toLowerCase().includes(search),
        )
      : options;
    const chosen = choice?.kind === 'option' ? options.find((option) => option.value === choice.value) : undefined;

    const labelId = label ? `${id}-label` : undefined;
    const descriptionIds =
      [description && `${id}-description`, showShortcuts && `${id}-shortcuts`].filter(Boolean).join(' ') || undefined;

    const items: ChoiceListItem[] = visibleOptions.map((option, index) => ({
      kind: 'preset',
      id: option.value,
      label: option.label,
      // A searchable list puts the description under the label (Figma "Single-select list / Searchable").
      description: allowSearch ? undefined : option.description,
      hint: allowSearch ? option.description : undefined,
      disabled: option.disabled,
      shortcut: showShortcuts && index < 9 ? index + 1 : undefined,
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
        {appearance !== 'list' ? (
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
              const Card = appearance === 'radio' ? RadioCard : OptionCard;
              return (
                <Card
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
        ) : allowSearch ? (
          <div className="flex flex-col gap-[11px]">
            <div className="relative">
              <HugeiconsIcon
                icon={Search01Icon}
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <InputBase
                type="search"
                aria-label={searchPlaceholder}
                className="ps-9"
                value={query}
                placeholder={searchPlaceholder}
                disabled={disabled}
                onChange={(event) => setQuery(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') event.preventDefault();
                }}
              />
            </div>
            {visibleOptions.length ? (
              <div className="max-h-60 overflow-y-auto">
                <ChoiceOptionsList
                  selectable
                  bleed={false}
                  chevrons={false}
                  items={items.filter((item) => item.kind !== 'text')}
                  labelledBy={labelId}
                  describedBy={descriptionIds}
                  required={required}
                  disabled={disabled}
                  readOnly={readOnly}
                />
              </div>
            ) : (
              <p role="status" className="px-2 text-p-sm text-muted-foreground">
                No options match your search.
              </p>
            )}
            {allowOther && (
              <ChoiceOptionsList
                bleed={false}
                items={items.flatMap((item) => (item.kind === 'text' ? [{ ...item, showDivider: true }] : []))}
                disabled={disabled}
                readOnly={readOnly}
              />
            )}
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
        {chosen?.details && chosen.details.length > 0 && (
          <ul aria-label={`${chosen.label}: details`} className="-mt-1 flex flex-col gap-2">
            {chosen.details.map((detail, index) => (
              <li
                key={index}
                className="text-[13px] leading-[18px] text-muted-foreground before:me-2 before:content-['•']"
              >
                {detail}
              </li>
            ))}
          </ul>
        )}
      </FieldFrame>
    );
  },
});
