import { useEffect, useRef, type ReactNode } from 'react';
import { CheckboxBase } from '@/components/atoms/Checkbox';
import { StatusBadgeBase } from '@/components/atoms/StatusBadge';
import { cn } from '@/lib/utils';
import type { DataTableCell, DataTableColumn, DataTableRow } from './DataTable.schema';

export type DataTableSelection = {
  selected: ReadonlySet<string>;
  onToggle: (value: string, checked: boolean) => void;
  onToggleAll: (checked: boolean) => void;
  /** Accessible name of a row's checkbox. */
  rowLabel: (row: DataTableRow) => string;
  allLabel: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** Draw the first column's text in the brand colour on selected rows (Figma "Recipient review"). */
  highlight?: boolean;
};

export type DataTableBaseProps = {
  columns: DataTableColumn[];
  rows: DataTableRow[];
  /**
   * `default`: Figma "Results table" / "Source evidence panel" (40px neutral-50 heading, 12px medium muted).
   * `compact`: Figma "Recipient review" (37px neutral-100 heading, 12px semibold dark, 48px rows).
   */
  density?: 'default' | 'compact';
  emptyMessage?: string;
  maxHeight?: number;
  labelledBy?: string;
  describedBy?: string;
  /** Extra control after a column heading, e.g. a filter. */
  headerAccessory?: (column: DataTableColumn) => ReactNode;
  selection?: DataTableSelection;
  /** Makes rows activatable (click or Enter on the first cell), e.g. to open the records behind a result. */
  onRowActivate?: (row: DataTableRow) => void;
  rowActionLabel?: (row: DataTableRow) => string;
  className?: string;
};

export function cellText(cell: DataTableCell | undefined): string {
  if (cell === undefined) return '';
  return typeof cell === 'string' ? cell : [cell.text, cell.description].filter(Boolean).join(' ');
}

const alignEnd = (column: DataTableColumn) => (column.align ?? (column.kind === 'number' ? 'end' : 'start')) === 'end';

/** A table whose heading stays in view while the rows scroll. Composed by DataTable, ResultsTable and RecipientReview. */
export function DataTableBase({
  columns,
  rows,
  density = 'default',
  emptyMessage = 'No records',
  maxHeight,
  labelledBy,
  describedBy,
  headerAccessory,
  selection,
  onRowActivate,
  rowActionLabel,
  className,
}: DataTableBaseProps) {
  const compact = density === 'compact';
  const selectAll = useRef<HTMLInputElement>(null);
  const selectedCount = selection ? rows.filter((row) => selection.selected.has(row.value)).length : 0;
  const allSelected = rows.length > 0 && selectedCount === rows.length;

  useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = selectedCount > 0 && !allSelected;
  }, [selectedCount, allSelected]);

  const th = cn(
    'sticky top-0 z-10 border-b border-border text-start text-p-xs whitespace-nowrap',
    compact
      ? 'h-[37px] bg-neutral-100 px-3 font-semibold text-foreground dark:bg-muted'
      : 'h-10 bg-neutral-50 px-3 font-medium text-muted-foreground dark:bg-muted',
  );
  const td = cn(
    'px-3 align-middle text-p-xs',
    compact ? 'py-1 text-foreground' : 'py-2.5 text-neutral-700 dark:text-foreground',
  );
  const checkboxCell = 'w-10 ps-2 pe-0';

  function renderCell(row: DataTableRow, column: DataTableColumn, first: boolean) {
    const cell = row.cells[column.key];
    if (cell === undefined || cell === '') return null;
    const { text, description, tone } =
      typeof cell === 'string' ? { text: cell, description: undefined, tone: undefined } : cell;
    if (column.kind === 'badge') return <StatusBadgeBase label={text} tone={tone} />;
    const highlighted = first && selection?.highlight && selection.selected.has(row.value);
    const main = (
      <span
        className={cn(
          'block whitespace-pre-line',
          column.emphasis && 'text-brand-500',
          highlighted && 'text-brand-700',
        )}
      >
        {text}
      </span>
    );
    return (
      <>
        {first && onRowActivate ? (
          <button
            type="button"
            aria-label={rowActionLabel?.(row)}
            className="block w-full cursor-pointer text-start text-p-xs font-normal outline-none after:absolute after:inset-0 after:content-['']"
            onClick={() => onRowActivate(row)}
          >
            {main}
          </button>
        ) : (
          main
        )}
        {description && <span className="block text-muted-foreground">{description}</span>}
      </>
    );
  }

  return (
    <div
      data-slot="data-table"
      // Scrolls both ways inside its border; the heading row stays in view.
      className={cn(
        'min-w-0 overflow-auto border border-border bg-background',
        compact ? 'rounded-chip' : 'rounded-control',
        className,
      )}
      style={maxHeight ? { maxHeight } : undefined}
      // Keyboard users can scroll it when nothing inside takes focus.
      tabIndex={onRowActivate || selection ? undefined : 0}
      role={onRowActivate || selection ? undefined : 'region'}
      aria-labelledby={onRowActivate || selection ? undefined : labelledBy}
    >
      <table
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className="w-full border-separate border-spacing-0"
      >
        <thead>
          <tr>
            {selection && (
              <th scope="col" className={cn(th, checkboxCell)}>
                <CheckboxBase
                  ref={selectAll}
                  aria-label={selection.allLabel}
                  className="align-middle"
                  checked={allSelected}
                  disabled={selection.disabled || rows.length === 0}
                  aria-readonly={selection.readOnly || undefined}
                  onChange={(event) => !selection.readOnly && selection.onToggleAll(event.currentTarget.checked)}
                />
              </th>
            )}
            {columns.map((column) => {
              const accessory = headerAccessory?.(column);
              return (
                <th key={column.key} scope="col" className={cn(th, alignEnd(column) && 'text-end')}>
                  {accessory ? (
                    <span className={cn('inline-flex items-center gap-1.5', alignEnd(column) && 'flex-row-reverse')}>
                      {column.label}
                      {accessory}
                    </span>
                  ) : (
                    column.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (selection ? 1 : 0)}
                className="px-3 py-6 text-center text-p-xs text-muted-foreground"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => {
              const last = index === rows.length - 1;
              const border = !last && 'border-b border-border';
              return (
                <tr
                  key={row.value}
                  className={cn(
                    onRowActivate &&
                      'relative hover:bg-neutral-50 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:-outline-offset-2 has-[button:focus-visible]:outline-brand-500 dark:hover:bg-muted',
                  )}
                >
                  {selection && (
                    <td className={cn(td, checkboxCell, border)}>
                      <CheckboxBase
                        aria-label={selection.rowLabel(row)}
                        className="relative z-[1] align-middle"
                        checked={selection.selected.has(row.value)}
                        disabled={selection.disabled}
                        aria-readonly={selection.readOnly || undefined}
                        onChange={(event) =>
                          !selection.readOnly && selection.onToggle(row.value, event.currentTarget.checked)
                        }
                      />
                    </td>
                  )}
                  {columns.map((column, columnIndex) => (
                    <td
                      key={column.key}
                      className={cn(
                        td,
                        border,
                        alignEnd(column) && 'text-end',
                        column.kind === 'number' && 'tabular-nums',
                      )}
                    >
                      {renderCell(row, column, columnIndex === 0)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
