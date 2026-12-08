import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { ChoiceOptionRow, type ChoiceOptionRowProps } from '@/chat-session/molecules/ChoiceOptionRow';
import { ChoiceOptionTextRow } from '@/chat-session/molecules/ChoiceOptionTextRow';
import { cn } from '@/lib/utils';

export type ChoiceListPresetItem = {
  kind: 'preset';
  id: string;
  label: ReactNode;
  description?: ReactNode;
  subLabel?: ReactNode;
  leading?: ReactNode;
  shortcut?: number | string;
  variant?: ChoiceOptionRowProps['variant'];
  onSelect: () => void;
};

export type ChoiceListExpandableItem = {
  kind: 'expandable';
  id: string;
  label: ReactNode;
  subLabel?: ReactNode;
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
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  showSubmitButton?: boolean;
};

export type ChoiceListItem = ChoiceListPresetItem | ChoiceListExpandableItem | ChoiceListTextItem;

export type ChoiceOptionsListProps = {
  items: ChoiceListItem[];
  labelledBy?: string;
  legend?: ReactNode;
  /** Set false when this list sits inside a parent `fieldset` (e.g. portal credentials). */
  composeFieldset?: boolean;
  className?: string;
  error?: ReactNode;
};

/** Chat-session molecule: numbered presets, expandable row, optional Other text. */
export function ChoiceOptionsList({
  items,
  labelledBy,
  legend,
  composeFieldset = true,
  className,
  error,
}: ChoiceOptionsListProps) {
  const rows = (
    <>
      {items.map((item) => {
        if (item.kind === 'preset') {
          return (
            <ChoiceOptionRow
              key={item.id}
              shortcut={item.shortcut}
              label={item.label}
              description={item.description}
              subLabel={item.subLabel}
              leading={item.leading}
              variant={item.variant}
              onSelect={item.onSelect}
            />
          );
        }
        if (item.kind === 'expandable') {
          return (
            <Fragment key={item.id}>
              <ChoiceOptionRow
                shortcut={item.shortcut}
                label={item.label}
                subLabel={item.subLabel}
                leading={item.leading}
                variant={item.variant}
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
            onSubmit={item.onSubmit}
            showSubmitButton={item.showSubmitButton}
          />
        );
      })}
    </>
  );

  return (
    <div className={cn('min-w-0 space-y-1', className)}>
      {composeFieldset ? (
        <fieldset className="min-w-0 space-y-1" aria-labelledby={labelledBy}>
          {legend && <legend className="mb-1 text-p-sm font-medium">{legend}</legend>}
          {rows}
        </fieldset>
      ) : (
        <div className="min-w-0 space-y-1" aria-labelledby={labelledBy}>
          {rows}
        </div>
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

