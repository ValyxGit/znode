import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Value } from '@sinclair/typebox/value';
import { InputBase, inputIssues } from '@/components/atoms/Input';
import { ChoiceOptionsList, type ChoiceListItem } from '@/components/molecules/ChoiceOptionsList';
import { FieldFrame, IsoDateString, defineComponent, type ValueIssue } from '@/contract';
import { cardIcons } from '@/lib/icons';
import { numberShortcutHint } from '@/lib/optionShortcuts';
import { moveRadioSelection } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';
import { OtherField } from './OtherField';
import {
  SingleSelectPropsSchema,
  SingleSelectValueSchema,
  singleSelectMeta,
  type SingleSelectProps,
} from './SingleSelect.schema';
import { Icon, SearchIcon, TickIcon } from '@/icons';

type CardOption = SingleSelectProps['options'][number];

/**
 * One option drawn as a card (Figma "Source option"): 66px with a description, a 16px icon,
 * a 14/16 medium label over a 12/20 description, 8px apart. Only the chosen card has a mark at its end, a tick.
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
        <Icon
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
      {selected && <Icon icon={TickIcon} size={16} aria-hidden="true" className="shrink-0 text-brand-600" />}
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

/** What the user has picked: one of the options, or "Other" with what they entered (maybe nothing yet). */
type Choice = { kind: 'option'; value: string } | { kind: 'other'; text: string } | null;

function initialChoice({ value, options, allowOther }: SingleSelectProps): Choice {
  if (value === undefined || value === '') return null;
  if (options.some((option) => option.value === value)) return { kind: 'option', value };
  return allowOther ? { kind: 'other', text: value } : null;
}

/** An answer given through "Other" must suit its field, e.g. a number for "number". */
function otherIssues(value: string, { options, allowOther, otherInputType = 'text' }: SingleSelectProps): ValueIssue[] {
  if (!allowOther || !value || options.some((option) => option.value === value)) return [];
  if (otherInputType === 'date')
    return Value.Check(IsoDateString, value) ? [] : [{ path: '/', message: 'Choose a date.' }];
  return otherInputType === 'textarea' ? [] : inputIssues(value, otherInputType);
}

/**
 * One answer from a short list of options. With `allowOther`, "Other" is one more option; only once it is picked
 * does its field (`otherInputType`: text, date, …) show under the list.
 */
export const SingleSelect = defineComponent({
  name: 'SingleSelect',
  tier: 'organism',
  category: 'field',
  propsSchema: SingleSelectPropsSchema,
  valueSchema: SingleSelectValueSchema,
  meta: singleSelectMeta,
  validateValue: otherIssues,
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
      otherInputType = 'text',
      otherPlaceholder = 'Type your answer',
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
    const committedOther = useRef(otherText);
    const otherField = useRef<HTMLElement>(null);
    const focusOther = useRef(false);
    const usingArrows = useRef(false);
    const [query, setQuery] = useState('');
    const search = allowSearch && appearance === 'list' ? query.trim().toLowerCase() : '';
    const visibleOptions = search
      ? options.filter((option) =>
          `${option.label} ${option.description ?? ''} ${option.value}`.toLowerCase().includes(search),
        )
      : options;
    const otherChosen = choice?.kind === 'other';
    const chosen = choice?.kind === 'option' ? options.find((option) => option.value === choice.value) : undefined;

    // Picking "Other" moves on to its field. Arrow keys only pass over the options, so they keep focus in the list.
    useEffect(() => {
      if (!focusOther.current) return;
      focusOther.current = false;
      otherField.current?.focus();
    });

    const trackArrows = {
      onKeyDownCapture: (event: KeyboardEvent) => {
        usingArrows.current = event.key.startsWith('Arrow');
      },
      onPointerDownCapture: () => {
        usingArrows.current = false;
      },
    };

    const labelId = label ? `${id}-label` : undefined;
    const descriptionIds =
      [description && `${id}-description`, showShortcuts && `${id}-shortcuts`].filter(Boolean).join(' ') || undefined;

    const items: ChoiceListItem[] = visibleOptions.map((option, index) => ({
      kind: 'preset',
      id: option.value,
      label: option.label,
      hint: option.description,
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
        kind: 'preset',
        id: `${id}-other`,
        label: otherLabel,
        shortcut: showShortcuts && options.length < 9 ? options.length + 1 : undefined,
        selected: otherChosen,
        // A searchable list scrolls and filters; "Other" stays in view at its end.
        className: allowSearch ? 'sticky bottom-0 bg-background' : undefined,
        onSelect: () => {
          focusOther.current = !usingArrows.current;
          setChoice({ kind: 'other', text: otherText });
          if (otherChosen) return;
          committedOther.current = otherText;
          // Without an entry yet the answer is not finished, so it is not a commit.
          ctx.emit(otherText, otherText.trim() ? 'commit' : 'input');
        },
      });
    }

    const otherPanel = allowOther && otherChosen && (
      <div className={cn(showShortcuts ? 'ps-8' : allowSearch && 'px-2')}>
        <OtherField
          fieldRef={otherField}
          inputType={otherInputType}
          label={otherLabel}
          placeholder={otherPlaceholder}
          value={otherText}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(text, { trigger, issue } = { trigger: 'input' }) => {
            if (readOnly) return;
            setOtherText(text);
            setChoice({ kind: 'other', text });
            if (trigger === 'commit') committedOther.current = text;
            ctx.emit(text, trigger, issue ? [{ path: '/', message: issue }] : undefined);
          }}
          onCommit={() => {
            if (readOnly || committedOther.current === otherText) return;
            committedOther.current = otherText;
            ctx.emit(otherText, 'commit');
          }}
        />
      </div>
    );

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
          <div className="flex flex-col gap-[11px]" {...trackArrows}>
            <div className="relative">
              <Icon
                icon={SearchIcon}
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
            {!visibleOptions.length && (
              <p role="status" className="px-2 text-p-sm text-muted-foreground">
                No options match your search.
              </p>
            )}
            {items.length > 0 && (
              <div className="max-h-60 overflow-y-auto">
                <ChoiceOptionsList
                  selectable
                  bleed={false}
                  chevrons={false}
                  items={items}
                  labelledBy={labelId}
                  describedBy={descriptionIds}
                  required={required}
                  disabled={disabled}
                  readOnly={readOnly}
                />
              </div>
            )}
            {otherPanel}
          </div>
        ) : (
          <div className="space-y-2" {...trackArrows}>
            <ChoiceOptionsList
              selectable
              chevrons={false}
              numberShortcuts={showShortcuts}
              items={items}
              labelledBy={labelId}
              describedBy={descriptionIds}
              required={required}
              disabled={disabled}
              readOnly={readOnly}
            />
            {otherPanel}
          </div>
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
