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
import { DragVerticalIcon, Icon } from '@/icons';
import { cn } from '@/lib/utils';
import type { DataTableCell, DataTableColumn, DataTableRow } from './DataTableBase.schema';
import { cellFile, type DataTableFile } from './tableFile';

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

/** The user's column order: column keys, for one set of columns. Kept only while the component is mounted. */
type ColumnOrder = { columnsKey: string; keys: string[] };

/** What the pointer is dragging: a column's edge (resize) or its grip (move). */
type Drag = { kind: 'resize' | 'move'; key: string };

/** Follows the pointer on the whole document until it is released; returns a function that stops early. */
function trackPointer(doc: Document, onMove: (event: PointerEvent) => void, onEnd: () => void): () => void {
  const stop = () => {
    doc.removeEventListener('pointermove', onMove);
    doc.removeEventListener('pointerup', stop);
    doc.removeEventListener('pointercancel', stop);
    onEnd();
  };
  doc.addEventListener('pointermove', onMove);
  doc.addEventListener('pointerup', stop);
  doc.addEventListener('pointercancel', stop);
  return stop;
}

/**
 * The rendered width of each data column, from its heading cell. With `max` (the first measurement), rounded up so
 * text that fits on one line still does; without, exact, so fixing the widths for a drag moves nothing.
 */
function readWidths(table: HTMLTableElement, max?: number): Widths {
  const widths: Widths = {};
  for (const th of table.querySelectorAll<HTMLElement>('thead th[data-column]')) {
    const measured = th.getBoundingClientRect().width;
    const width = max === undefined ? measured : Math.min(Math.ceil(measured), max);
    widths[th.dataset.column!] = Math.max(width, MIN_COLUMN_WIDTH);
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
  /** The API origin, put in front of each cell's `href`. */
  fileBaseUrl?: string;
  /** Opens a cell's Excel or CSV file; the parent shows it in a SpreadsheetPanel. Without it every file downloads. */
  onPreviewFile?: (file: DataTableFile) => void;
  className?: string;
};

export function cellText(cell: DataTableCell | undefined): string {
  if (cell === undefined) return '';
  return typeof cell === 'string' ? cell : [cell.text, cell.description].filter(Boolean).join(' ');
}

/** The text of a cell with a file: a button that opens it in the side panel, or a download link. */
function FileLink({
  file,
  onPreview,
  children,
}: {
  file: DataTableFile;
  onPreview?: (file: DataTableFile) => void;
  children: ReactNode;
}) {
  const className =
    // Above the row's own button, which covers the whole row.
    'relative z-[1] inline-block max-w-full cursor-pointer rounded-sm text-start text-p-xs text-brand-600 underline underline-offset-2 outline-none hover:text-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-brand-500';
  if (file.preview && onPreview) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Preview ${file.name}`}
        className={className}
        onClick={() => onPreview(file)}
      >
        {children}
      </button>
    );
  }
  return (
    <a href={file.url} download={file.name} aria-label={`Download ${file.name}`} className={className}>
      {children}
    </a>
  );
}

const alignEnd = (column: DataTableColumn) => (column.align ?? (column.kind === 'number' ? 'end' : 'start')) === 'end';

/**
 * A table whose heading stays in view while the rows scroll both ways. It shows the heading and up to
 * {@link VISIBLE_ROWS} rows (or `maxHeight` pixels). The user can drag a heading's edge to resize its column
 * (double-click resets it) and its grip to move it. A cell with `href` links to its file. Widths and order are this component's own state: they are not
 * part of any value and reset when it mounts again. Composed by DataTable, ResultsTable, EvidencePanel and
 * RecipientReview.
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
  fileBaseUrl,
  onPreviewFile,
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

  // Column order: the props' order until the user drags a column's grip. Like the widths, it lives in this
  // component only, so it resets when the columns change or the card is rendered again.
  const [order, setOrder] = useState<ColumnOrder>();
  const byKey = new Map(columns.map((column) => [column.key, column]));
  const ordered = order?.columnsKey === columnsKey ? order.keys.map((key) => byKey.get(key)!).filter(Boolean) : columns;
  /** The column that names the row: its cell holds the row's open button and the selected highlight. */
  const primaryKey = columns[0]?.key;

  const [drag, setDrag] = useState<Drag>();
  const stopDrag = useRef<(() => void) | null>(null);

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

  useEffect(() => () => stopDrag.current?.(), []);

  function beginDrag(next: Drag, onMove: (event: PointerEvent) => void) {
    const table = tableRef.current!;
    stopDrag.current?.();
    stopDrag.current = trackPointer(table.ownerDocument, onMove, () => {
      stopDrag.current = null;
      setDrag(undefined);
    });
    setDrag(next);
  }

  function startResize(event: ReactPointerEvent<HTMLElement>, key: string) {
    const table = tableRef.current;
    if (event.button !== 0 || !table) return;
    event.preventDefault();
    // Fix every column at the width it shows now (the last one included, filling the box), so only the
    // dragged one moves and it follows the pointer from the first pixel.
    const base = readWidths(table);
    const startWidth = base[key] ?? MIN_COLUMN_WIDTH;
    const startX = event.clientX;
    const direction = getComputedStyle(table).direction === 'rtl' ? -1 : 1;
    const setCustom = (custom: Widths) =>
      setLayout((previous) => ({
        columnsKey,
        start: previous?.columnsKey === columnsKey ? previous.start : base,
        custom,
      }));
    beginDrag({ kind: 'resize', key }, (moveEvent) => {
      const width = startWidth + (moveEvent.clientX - startX) * direction;
      setCustom({ ...base, [key]: Math.max(MIN_COLUMN_WIDTH, width) });
    });
    setCustom(base);
  }

  /**
   * Drag a column's grip sideways to move the column. It takes a neighbour's place once the pointer passes the
   * middle of that neighbour's heading, so columns of different widths don't swap back and forth.
   */
  function startMove(event: ReactPointerEvent<HTMLElement>, key: string) {
    const table = tableRef.current;
    const box = scrollRef.current;
    if (event.button !== 0 || !table || !box) return;
    event.preventDefault();
    const rtl = getComputedStyle(table).direction === 'rtl';
    beginDrag({ kind: 'move', key }, (moveEvent) => {
      const x = moveEvent.clientX;
      // Near an edge of the box, scroll so columns out of view can be reached.
      const edge = box.getBoundingClientRect();
      if (x < edge.left + 32) box.scrollLeft -= 16;
      else if (x > edge.right - 32) box.scrollLeft += 16;

      const headings = [...table.querySelectorAll<HTMLElement>('thead th[data-column]')];
      const keys = headings.map((th) => th.dataset.column!);
      const from = keys.indexOf(key);
      const to = headings.findIndex((th) => {
        const { left, right } = th.getBoundingClientRect();
        return x >= left && x < right;
      });
      if (from === -1 || to === -1 || to === from) return;
      const { left, right } = headings[to]!.getBoundingClientRect();
      const middle = (left + right) / 2;
      // Later in the row is to the right (left in RTL); the pointer must be past the middle on the far side.
      const later = to > from !== rtl;
      if (later ? x < middle : x > middle) return;
      keys.splice(to, 0, ...keys.splice(from, 1));
      setOrder({ columnsKey, keys });
    });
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
  // The table always fills the box, and scrolls sideways when its columns are wider. Until the user resizes, the
  // columns share any spare width. After, the last column takes it (it has no width of its own, so fixed layout
  // gives it the rest), and the other columns stay exactly where the user dragged them.
  const tableStyle: CSSProperties | undefined = widths && { tableLayout: 'fixed', width: `max(${total}px, 100%)` };
  const fillKey = current?.custom ? ordered[ordered.length - 1]?.key : undefined;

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

  /** `primary`: the column that names the row, wherever the user has moved it. */
  function renderCell(row: DataTableRow, column: DataTableColumn, primary: boolean) {
    const cell = row.cells[column.key];
    if (cell === undefined || cell === '') return null;
    const { text, description, tone } =
      typeof cell === 'string' ? { text: cell, description: undefined, tone: undefined } : cell;
    const file = cellFile(cell, fileBaseUrl);
    const link = (content: ReactNode) =>
      file ? (
        <FileLink file={file} onPreview={onPreviewFile}>
          {content}
        </FileLink>
      ) : (
        content
      );
    if (column.kind === 'badge') return link(<StatusBadgeBase label={text} tone={tone} />);
    const highlighted = primary && selection?.highlight && selection.selected.has(row.value);
    const main = (
      <span
        className={cn(
          'block whitespace-pre-line',
          column.emphasis && !file && 'text-brand-500',
          highlighted && 'text-brand-700',
        )}
      >
        {text}
      </span>
    );
    return (
      <>
        {primary && onRowActivate ? (
          <button
            type="button"
            data-row-action=""
            aria-label={rowActionLabel?.(row)}
            className="block w-full cursor-pointer text-start text-p-xs font-normal outline-none after:absolute after:inset-0 after:content-['']"
            onClick={() => onRowActivate(row)}
          >
            {!file && main}
          </button>
        ) : null}
        {(file || !primary || !onRowActivate) && link(main)}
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
        drag && 'select-none',
        drag?.kind === 'resize' && 'cursor-col-resize',
        drag?.kind === 'move' && 'cursor-grabbing',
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
            {ordered.map((column) => (
              <col
                key={column.key}
                className={cn(drag?.kind === 'move' && drag.key === column.key && 'bg-neutral-50 dark:bg-muted')}
                style={column.key === fillKey ? undefined : { width: widths[column.key] ?? MIN_COLUMN_WIDTH }}
              />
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
            {ordered.map((column) => {
              const accessory = headerAccessory?.(column);
              const moving = drag?.kind === 'move' && drag.key === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  data-column={column.key}
                  data-moving={moving || undefined}
                  className={cn(th, alignEnd(column) && 'text-end', 'data-[moving]:text-foreground')}
                >
                  <span className="flex min-w-0 items-center gap-1">
                    <span
                      className={cn('flex min-w-0 flex-1 items-center gap-1.5', alignEnd(column) && 'flex-row-reverse')}
                    >
                      <span className="truncate">{column.label}</span>
                      {accessory}
                    </span>
                    {/* The grip and the edge below are pointer-only, like zoolander's ResizableTable: hidden
                        from assistive tech, which reads every cell whatever the columns' order and width. */}
                    <span
                      aria-hidden="true"
                      data-slot="column-grip"
                      data-moving={moving || undefined}
                      className="-me-1 flex shrink-0 cursor-grab touch-none select-none text-neutral-400 hover:text-neutral-600 data-[moving]:cursor-grabbing data-[moving]:text-brand-500"
                      onPointerDown={(event) => startMove(event, column.key)}
                    >
                      <Icon icon={DragVerticalIcon} size={14} />
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    data-slot="column-resizer"
                    data-resizing={(drag?.kind === 'resize' && drag.key === column.key) || undefined}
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
                      'relative hover:bg-neutral-50 has-[[data-row-action]:focus-visible]:outline-2 has-[[data-row-action]:focus-visible]:-outline-offset-2 has-[[data-row-action]:focus-visible]:outline-brand-500 dark:hover:bg-muted',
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
                  {ordered.map((column) => (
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
                      {renderCell(row, column, column.key === primaryKey)}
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
