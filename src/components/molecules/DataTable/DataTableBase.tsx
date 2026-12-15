import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { CheckboxBase } from '@/components/atoms/Checkbox';
import { StatusBadgeBase } from '@/components/atoms/StatusBadge';
import { cn } from '@/lib/utils';
import type { DataTableCell, DataTableColumn, DataTableRow } from './DataTable.schema';

/** Body rows in view under the heading before the table scrolls, unless `maxHeight` is given. */
export const VISIBLE_ROWS = 5;
/** Narrowest a column can be dragged to. */
export const MIN_COLUMN_WIDTH = 48;
/** Widest a column starts at; longer text wraps until the user widens the column. */
export const MAX_START_COLUMN_WIDTH = 320;
/** The selection checkbox column (`w-10`). */
const CHECKBOX_COLUMN_WIDTH = 40;

type Widths = Record<string, number>;

type ColumnLayout = {
  /** Which columns the widths belong to; new columns are measured again. */
  columnsKey: string;
  /** Each column's content width, clamped, measured once. The columns share any spare width. */
  start: Widths;
  /** Set once the user resizes a column: every column's width, and the table is exactly their sum. */
  custom?: Widths;
};

/** The rendered width of each data column, from its heading cell. */
function readWidths(table: HTMLTableElement, max = Infinity): Widths {
  const widths: Widths = {};
  for (const th of table.querySelectorAll<HTMLElement>('thead th[data-column]')) {
    const width = Math.ceil(th.getBoundingClientRect().width);
    widths[th.dataset.column!] = Math.min(Math.max(width, MIN_COLUMN_WIDTH), max);
  }
  return widths;
}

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

/**
 * A table whose heading stays in view while the rows scroll both ways. It shows the heading and up to
 * {@link VISIBLE_ROWS} rows (or `maxHeight` pixels), and the user can drag a heading's edge to resize its column
 * (double-click resets it). Composed by DataTable, ResultsTable, EvidencePanel and RecipientReview.
 */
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

  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);

  // Column widths. The first render lays the table out at its content width; that is measured before paint
  // and the table switches to fixed widths, so text wraps inside its column and wide tables scroll sideways.
  const columnsKey = columns.map((column) => column.key).join('\u0000');
  const [layout, setLayout] = useState<ColumnLayout>();
  const current = layout?.columnsKey === columnsKey ? layout : undefined;
  const widths = current?.custom ?? current?.start;
  const [resizing, setResizing] = useState<string>();
  const stopResize = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const box = scrollRef.current;
    const table = tableRef.current;
    if (current || !box || !table) return;
    const measure = () => {
      // Hidden (no width yet): measure when it is shown.
      if (box.clientWidth === 0) return false;
      setLayout({ columnsKey, start: readWidths(table, MAX_START_COLUMN_WIDTH) });
      return true;
    };
    if (measure()) return;
    const observer = new ResizeObserver(() => measure() && observer.disconnect());
    observer.observe(box);
    return () => observer.disconnect();
  }, [current, columnsKey]);

  // Height: the heading and the first VISIBLE_ROWS rows, measured, as rows wrap and vary in height.
  const [fitHeight, setFitHeight] = useState<number>();

  useLayoutEffect(() => {
    const box = scrollRef.current;
    const table = tableRef.current;
    if (maxHeight !== undefined || !box || !table) return;
    const measure = () => {
      const bodyRows = table.tBodies[0]?.rows;
      const last = bodyRows && bodyRows.length > VISIBLE_ROWS ? bodyRows[VISIBLE_ROWS - 1] : undefined;
      const content = last ? last.getBoundingClientRect().bottom - table.getBoundingClientRect().top : 0;
      // offsetHeight - clientHeight: the borders, plus a horizontal scrollbar when the columns overflow.
      setFitHeight(content > 0 ? Math.ceil(content + box.offsetHeight - box.clientHeight) : undefined);
    };
    measure();
    // Rows and column widths change the table's size, and with it the rows' heights.
    const observer = new ResizeObserver(measure);
    observer.observe(table);
    return () => observer.disconnect();
  }, [maxHeight]);

  useEffect(() => () => stopResize.current?.(), []);

  function startResize(event: ReactPointerEvent<HTMLElement>, key: string) {
    const table = tableRef.current;
    if (event.button !== 0 || !table) return;
    event.preventDefault();
    stopResize.current?.();
    // Fix every column at the width it has now, so only the dragged one moves.
    const base = current?.custom ?? readWidths(table);
    const startWidth = base[key] ?? MIN_COLUMN_WIDTH;
    const startX = event.clientX;
    const direction = getComputedStyle(table).direction === 'rtl' ? -1 : 1;
    const setCustom = (custom: Widths) =>
      setLayout((previous) => ({
        columnsKey,
        start: previous?.columnsKey === columnsKey ? previous.start : base,
        custom,
      }));
    const move = (moveEvent: PointerEvent) => {
      const width = Math.round(startWidth + (moveEvent.clientX - startX) * direction);
      setCustom({ ...base, [key]: Math.max(MIN_COLUMN_WIDTH, width) });
    };
    const doc = table.ownerDocument;
    const stop = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', stop);
      doc.removeEventListener('pointercancel', stop);
      stopResize.current = null;
      setResizing(undefined);
    };
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', stop);
    doc.addEventListener('pointercancel', stop);
    stopResize.current = stop;
    setResizing(key);
    setCustom(base);
  }

  /** Double-click: back to the width the column started at. */
  function resetWidth(key: string) {
    setLayout((previous) => {
      if (previous?.columnsKey !== columnsKey || !previous.custom) return previous;
      const width = previous.start[key];
      return width === undefined ? previous : { ...previous, custom: { ...previous.custom, [key]: width } };
    });
  }

  const total = widths
    ? columns.reduce(
        (sum, column) => sum + (widths[column.key] ?? MIN_COLUMN_WIDTH),
        selection ? CHECKBOX_COLUMN_WIDTH : 0,
      )
    : 0;
  const tableStyle: CSSProperties | undefined = widths && {
    tableLayout: 'fixed',
    // Until the user resizes, the columns share any spare width; after, the table is the sum of the columns.
    width: current?.custom ? total : `max(${total}px, 100%)`,
  };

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
  // A fixed-width column wraps long words and clips what still doesn't fit (a badge in a narrow column).
  const dataCell = 'overflow-hidden break-words';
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
      ref={scrollRef}
      data-slot="data-table"
      // Scrolls both ways inside its border; the heading row stays in view.
      className={cn(
        'min-w-0 overflow-auto border border-border bg-background',
        compact ? 'rounded-chip' : 'rounded-control',
        resizing && 'cursor-col-resize select-none',
        className,
      )}
      style={{ maxHeight: maxHeight ?? fitHeight }}
      // Keyboard users can scroll it when nothing inside takes focus.
      tabIndex={onRowActivate || selection ? undefined : 0}
      role={onRowActivate || selection ? undefined : 'region'}
      aria-labelledby={onRowActivate || selection ? undefined : labelledBy}
    >
      <table
        ref={tableRef}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        // Before the widths are measured, the table takes its content width (see the layout effect).
        className={cn('border-separate border-spacing-0', !widths && 'w-max')}
        style={tableStyle}
      >
        {widths && (
          <colgroup>
            {selection && <col style={{ width: CHECKBOX_COLUMN_WIDTH }} />}
            {columns.map((column) => (
              <col key={column.key} style={{ width: widths[column.key] ?? MIN_COLUMN_WIDTH }} />
            ))}
          </colgroup>
        )}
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
                <th
                  key={column.key}
                  scope="col"
                  data-column={column.key}
                  className={cn(th, alignEnd(column) && 'text-end')}
                >
                  <span className={cn('flex min-w-0 items-center gap-1.5', alignEnd(column) && 'flex-row-reverse')}>
                    <span className="truncate">{column.label}</span>
                    {accessory}
                  </span>
                  {/* Pointer-only, like zoolander's ResizableTable: hidden from assistive tech, which reads the
                      full cells whatever their width. */}
                  <span
                    aria-hidden="true"
                    data-slot="column-resizer"
                    data-resizing={resizing === column.key || undefined}
                    className="absolute inset-y-0 end-0 w-2 cursor-col-resize touch-none select-none border-e-2 border-transparent hover:border-neutral-300 data-[resizing]:border-brand-500"
                    onPointerDown={(event) => startResize(event, column.key)}
                    onDoubleClick={() => resetWidth(column.key)}
                  />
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
                        dataCell,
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
