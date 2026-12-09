import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { selectOptionByNumber } from '@/lib/optionShortcuts';
import { moveRadioSelection } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';
import { ChoiceOptionRow, type ChoiceOptionRowProps } from './ChoiceOptionRow';
import { ChoiceOptionTextRow } from './ChoiceOptionTextRow';

export type ChoiceListPresetItem = {
  kind: 'preset';
  id: string;
  label: ReactNode;
  description?: ReactNode;
  hint?: ReactNode;
  leading?: ReactNode;
  shortcut?: number | string;
  variant?: ChoiceOptionRowProps['variant'];
  disabled?: boolean;
  /** In a `selectable` list: whether this option is the current answer. */
  selected?: boolean;
  onSelect: () => void;
};

export type ChoiceListExpandableItem = {
  kind: 'expandable';
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  leading?: ReactNode;
  shortcut?: number | string;
  variant?: ChoiceOptionRowProps['variant'];
  expanded: boolean;
  panelId: string;
  onToggle: () => void;
  panel: ReactNode;
};

export type ChoiceListTextItem = {
  kind: 'text';
  id: string;
  shortcut?: number | string;
  label: string;
  placeholder?: string;
  showDivider?: boolean;
  value: string;
  onChange: (value: string) => void;
  onCommit?: (value: string) => void;
  selected?: boolean;
};

export type ChoiceListItem = ChoiceListPresetItem | ChoiceListExpandableItem | ChoiceListTextItem;

export type ChoiceOptionsListProps = {
  items: ChoiceListItem[];
  labelledBy?: string;
  describedBy?: string;
  legend?: ReactNode;
  /** Set false when this list sits inside a parent `fieldset`. */
  composeFieldset?: boolean;
  /**
   * Single-select mode: preset rows form a radio group (one tab stop, arrow keys move and select)
   * and show a tick on the selected row. Expandable rows are not used in this mode.
   */
  selectable?: boolean;
  /** Pressing 1–9 while focus is inside the list picks the row with that shortcut. */
  numberShortcuts?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  error?: ReactNode;
};

/**
 * Numbered option rows: presets, rows that expand a panel, and a free-text "Other" row.
 * A layout part for organisms (SingleSelect, MultiSelect, DateRange, ConnectionForm); rows can hold
 * panels, which are not JSON, so it is composed in code rather than rendered from JSON.
 */
export function ChoiceOptionsList({
  items,
  labelledBy,
  describedBy,
  legend,
  composeFieldset = true,
  selectable = false,
  numberShortcuts = false,
  required,
  disabled,
  readOnly,
  className,
  error,
}: ChoiceOptionsListProps) {
  const presets = items.filter((item): item is ChoiceListPresetItem => item.kind === 'preset');
  const focusable = presets.find((item) => item.selected && !item.disabled) ?? presets.find((item) => !item.disabled);

  const renderRow = (item: ChoiceListItem) => {
    if (item.kind === 'preset') {
      return (
        <ChoiceOptionRow
          key={item.id}
          shortcut={item.shortcut}
          label={item.label}
          description={item.description}
          hint={item.hint}
          leading={item.leading}
          variant={item.variant}
          disabled={disabled || item.disabled}
          selected={selectable ? Boolean(item.selected) : undefined}
          tabIndex={selectable ? (item === focusable ? 0 : -1) : undefined}
          onSelect={readOnly ? () => {} : item.onSelect}
        />
      );
    }
    if (item.kind === 'expandable') {
      return (
        <Fragment key={item.id}>
          <ChoiceOptionRow
            shortcut={item.shortcut}
            label={item.label}
            hint={item.hint}
            leading={item.leading}
            variant={item.variant}
            disabled={disabled}
            expanded={item.expanded}
            ariaControls={item.panelId}
            onSelect={item.onToggle}
          />
          <div id={item.panelId} hidden={!item.expanded} className="space-y-4 px-1 pb-1 pt-2">
            {item.panel}
          </div>
        </Fragment>
      );
    }
    return (
      <ChoiceOptionTextRow
        key={item.id}
        shortcut={item.shortcut}
        label={item.label}
        placeholder={item.placeholder}
        showDivider={item.showDivider}
        value={item.value}
        onChange={item.onChange}
        onCommit={item.onCommit}
        selected={item.selected}
        disabled={disabled}
        readOnly={readOnly}
      />
    );
  };

  const rows = selectable ? (
    <>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
        className="min-w-0 space-y-1"
      >
        {presets.map(renderRow)}
      </div>
      {items.filter((item) => item.kind !== 'preset').map(renderRow)}
    </>
  ) : (
    items.map(renderRow)
  );

  return (
    <div
      className={cn('min-w-0 space-y-1', className)}
      onKeyDown={(event) => {
        if (selectable) moveRadioSelection(event);
        if (numberShortcuts) selectOptionByNumber(event.nativeEvent, event.currentTarget);
      }}
    >
      {selectable ? (
        rows
      ) : composeFieldset ? (
        <fieldset className="min-w-0 space-y-1" aria-labelledby={labelledBy} aria-describedby={describedBy}>
          {legend && <legend className="mb-1 text-p-sm font-medium">{legend}</legend>}
          {rows}
        </fieldset>
      ) : (
        <div className="min-w-0 space-y-1">{rows}</div>
      )}
      {error && (
        <p role="alert" className="px-1 text-p-sm text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}

ChoiceOptionsList.displayName = 'ChoiceOptionsList';
