import {
  Fragment,
  memo,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { ChevronDownIcon, ChevronUpIcon, DownloadIcon, Icon, SortIcon } from '@/icons';
import { rowCells, toRows, type SheetCells } from './sheetCells';
import { SpreadsheetPropsSchema, SpreadsheetValueSchema, spreadsheetMeta } from './Spreadsheet.schema';
import {
  MAX_COLUMNS,
  MAX_EDIT_COLUMNS,
  MAX_EDIT_ROWS,
  columnLetter,
  downloadWorkbook,
  editedFileName,
  loadWorkbook,
  parseAddress,
  parseClipboard,
  tidyRows,
  type LoadedSheet,
} from './spreadsheetFile';
import { sortColumnOrder, type SortDirection } from './spreadsheetSort';
import { sortInWorker } from './spreadsheetWorkers';

// Figma "Spreadsheet editor / Imported data": a 28px letter row, a 32px pinned first row, then 33px rows
// (each counting its 1px bottom border), and a 46px row-number column.
const LETTER_ROW = 28;
const PINNED_ROW = 32;
const ROW = 33;
const HEADER = LETTER_ROW + PINNED_ROW;
const ROW_NUMBER_WIDTH = 46;
const MIN_COLUMN_WIDTH = 64;
const MAX_COLUMN_WIDTH = 320;
const CELL_PADDING = 21; // px-2, the 1px border and room for wider digits than the canvas measures
const OVERSCAN = 8;
const DEFAULT_VISIBLE_ROWS = 9;
const EDITABLE_MIN_COLUMNS = 4;
const SORT_BUTTON = 24; // the 20px sort button in a heading cell and its gap
/** Columns of up to this many rows sort at once; longer ones in the sort worker, so the page stays responsive. */
const SYNC_SORT_ROWS = 10_000;
/** Column widths are measured on the first rows and an even sample of the rest. */
const MEASURE_FIRST_ROWS = 500;
/** Sorted orders kept per sheet, so flipping between sorts is instant: each is 4 bytes a row. */
const SORT_CACHE_SIZE = 4;
const MEASURE_SAMPLE_ROWS = 1_500;

const formatCount = (count: number) => count.toLocaleString('en-US');

type Address = { row: number; column: number };
type Load = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; sheets: LoadedSheet[] };
type Editing = { draft: string; in: 'cell' | 'bar' };
type Sort = { sheet: number; column: number; direction: SortDirection };
/** A sort on screen: `order[i]` is the file row shown at display row `i + 1`. Only for the cells it was made from. */
type SortedView = { sort: Sort; order: Uint32Array; cells: SheetCells };

const sheetOf = (name: string, rows: readonly (readonly string[])[]): LoadedSheet => {
  const cells = rowCells(rows);
  return {
    name,
    cells,
    totalRows: cells.rowCount,
    totalColumns: cells.columnCount,
    rowsCut: false,
    columnsCut: false,
  };
};

const blankSheet = () => sheetOf('Sheet1', []);
const NO_CELLS = rowCells([]);

/** The cell to start on: the given address, else A2 (the first cell under the pinned row), else A1. */
function startCell(rowCount: number, address?: string): Address {
  const parsed = address ? parseAddress(address) : null;
  if (parsed) return parsed;
  return { row: rowCount > 1 ? 1 : 0, column: 0 };
}

/** Copies `block` into `rows` at `at`, growing the sheet as needed. Null when it would pass the editing limits. */
function writeBlock(rows: readonly string[][], at: Address, block: readonly string[][]): string[][] | null {
  const endRow = at.row + block.length;
  const endColumn = at.column + block.reduce((max, line) => Math.max(max, line.length), 0);
  if (endRow > MAX_EDIT_ROWS || endColumn > MAX_EDIT_COLUMNS) return null;
  const width = Math.max(rows[0]?.length ?? 0, ...rows.map((row) => row.length), endColumn);
  return Array.from({ length: Math.max(rows.length, endRow) }, (_, row) => {
    const cells = Array.from({ length: width }, (_, column) => rows[row]?.[column] ?? '');
    const line = block[row - at.row];
    if (line) cells.splice(at.column, line.length, ...line);
    return cells;
  });
}

/** The rows widths are measured on: the first ones, then an even sample, so a huge sheet costs the same. */
function measuredRows(rowCount: number): number[] {
  const first = Math.min(rowCount, MEASURE_FIRST_ROWS);
  const rest = rowCount - first;
  const sample = Math.min(rest, MEASURE_SAMPLE_ROWS);
  const rows = Array.from({ length: first }, (_, row) => row);
  for (let index = 0; index < sample; index += 1) rows.push(first + Math.floor((index * rest) / sample));
  return rows;
}

/**
 * Text widths at the cells' font (12px), so columns fit their content and don't jump while scrolling.
 * Only each column's longest texts are measured. `headingExtra` makes room in the first row for the sort button.
 */
function measureColumns(cells: SheetCells, columnCount: number, headingExtra = 0): number[] {
  const context = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1).getContext('2d') : null;
  if (context) context.font = `400 12px ${getComputedStyle(document.body).fontFamily}`;
  const measure = (text: string) => {
    const shown = text.split(/\r?\n/).join(' ↵ ');
    return context ? context.measureText(shown).width : shown.length * 7;
  };
  const rows = measuredRows(cells.rowCount);
  return Array.from({ length: columnCount }, (_, column) => {
    // The longest few texts by length; proportional glyphs can make a slightly shorter one wider.
    const longest: string[] = [];
    for (const row of rows) {
      const text = cells.text(row, column);
      if (!text || (longest.length === 3 && text.length <= longest[2].length)) continue;
      longest.push(text);
      longest.sort((a, b) => b.length - a.length);
      if (longest.length > 3) longest.pop();
    }
    const widest = Math.max(0, ...longest.map(measure));
    const heading = headingExtra && cells.text(0, column) !== '' ? measure(cells.text(0, column)) + headingExtra : 0;
    const extra = headingExtra && column < cells.columnCount ? headingExtra : 0;
    const content = Math.max(widest, heading, extra);
    return Math.min(MAX_COLUMN_WIDTH, Math.max(MIN_COLUMN_WIDTH, Math.ceil(content + CELL_PADDING)));
  });
}

/** Columns fill the grid when they are narrower than it (Figma "Imported data"); wider grids scroll sideways. */
function fitColumns(widths: number[], available: number): number[] {
  const total = widths.reduce((sum, width) => sum + width, 0);
  if (!available || total >= available) return widths;
  const scaled = widths.map((width) => Math.floor((width * available) / total));
  scaled[scaled.length - 1] += available - scaled.reduce((sum, width) => sum + width, 0);
  return scaled;
}

/** Cell text with line breaks shown as a grey ↵, so every row keeps its fixed height. */
function CellText({ value }: { value: string }) {
  const lines = value.split(/\r?\n/);
  if (lines.length === 1) return <>{value}</>;
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="px-1 text-neutral-400">↵</span>}
          {line}
        </Fragment>
      ))}
    </>
  );
}

const headerCell = 'border-b border-e border-border bg-muted p-0 font-normal';

/** What a row tells the grid. Stable for the grid's life, so rows re-render only when their own props change. */
type RowActions = {
  pointerDown: (address: Address, event: ReactMouseEvent) => void;
  doubleClick: (text: string) => void;
  editorChange: (draft: string) => void;
  editorKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  editorBlur: () => void;
  sort: (column: number) => void;
};

type RowProps = {
  id: string;
  /** Position on screen; `fileRow` is the file's row shown there. They differ while sorted. */
  row: number;
  fileRow: number;
  cells: SheetCells;
  widths: number[];
  /** The selected column if the selection is in this row, else -1. */
  selectedColumn: number;
  /** The open editor, only on the selected row. */
  editing: Editing | null;
  disabled: boolean;
  /** First row only: columns up to this one get a sort button (0 for none), and the sort shown or running. */
  sortableColumns: number;
  sortColumn: number | null;
  sortDirection: SortDirection | null;
  sortingColumn: number | null;
  actions: RowActions;
};

const SheetRow = memo(function SheetRow({
  id,
  row,
  fileRow,
  cells,
  widths,
  selectedColumn,
  editing,
  disabled,
  sortableColumns,
  sortColumn,
  sortDirection,
  sortingColumn,
  actions,
}: RowProps) {
  const pinned = row === 0;
  const sticky = pinned ? { top: LETTER_ROW } : undefined;
  return (
    <tr aria-rowindex={row + 2} style={{ height: pinned ? PINNED_ROW : ROW }}>
      <th
        scope="row"
        style={sticky}
        className={cn(
          headerCell,
          'sticky start-0 text-center text-neutral-600 dark:text-muted-foreground',
          pinned ? 'z-30' : 'z-10',
        )}
      >
        {fileRow + 1}
      </th>
      {widths.map((_, column) => {
        const selected = column === selectedColumn;
        const text = cells.text(fileRow, column);
        const sortButton = pinned && column < sortableColumns;
        const sorted = sortColumn === column ? sortDirection : null;
        const sorting = sortingColumn === column;
        const name = text.trim() || `column ${columnLetter(column)}`;
        return (
          <td
            key={column}
            id={`${id}-${row}-${column}`}
            role="gridcell"
            aria-colindex={column + 2}
            aria-selected={selected}
            style={sticky}
            className={cn(
              'truncate border-b border-e border-border px-2 whitespace-nowrap',
              pinned ? 'sticky z-20 bg-muted' : 'bg-background',
              selected &&
                'relative bg-brand-50 group-focus:ring-2 group-focus:ring-brand-500 group-focus:ring-inset dark:bg-muted',
              selected && pinned && 'sticky',
              !disabled && 'cursor-cell',
            )}
            onMouseDown={(event) => actions.pointerDown({ row, column }, event)}
            onDoubleClick={() => actions.doubleClick(text)}
          >
            {selected && editing?.in === 'cell' ? (
              <input
                ref={(input) => input?.focus()}
                aria-label={`Edit ${columnLetter(column)}${fileRow + 1}`}
                value={editing.draft}
                spellCheck={false}
                autoComplete="off"
                className="absolute inset-0 size-full border-0 bg-background px-2 text-p-xs text-neutral-700 outline-none ring-2 ring-brand-500 ring-inset dark:text-foreground"
                onFocus={(event) => {
                  const end = event.currentTarget.value.length;
                  event.currentTarget.setSelectionRange(end, end);
                }}
                onChange={(event) => actions.editorChange(event.currentTarget.value)}
                onKeyDown={actions.editorKeyDown}
                onBlur={actions.editorBlur}
              />
            ) : sortButton ? (
              <div className="flex items-center gap-1">
                <span className="min-w-0 flex-1 truncate">
                  <CellText value={text} />
                </span>
                <button
                  type="button"
                  tabIndex={-1}
                  data-slot="sort-button"
                  data-sorted={sorted ?? undefined}
                  aria-busy={sorting || undefined}
                  aria-label={
                    sorted === 'ascending'
                      ? `Sort by ${name}, descending`
                      : sorted === 'descending'
                        ? `Stop sorting by ${name}`
                        : `Sort by ${name}, ascending`
                  }
                  title={sorting ? 'Sorting…' : sorted ? `Sorted ${sorted}` : 'Sort'}
                  className={cn(
                    'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm hover:bg-neutral-200 dark:hover:bg-accent',
                    sorted || sorting
                      ? 'text-brand-600 dark:text-brand-400'
                      : 'text-neutral-500 dark:text-muted-foreground',
                    sorting && 'animate-pulse',
                  )}
                  onClick={() => actions.sort(column)}
                >
                  <Icon
                    icon={sorted === 'ascending' ? ChevronUpIcon : sorted === 'descending' ? ChevronDownIcon : SortIcon}
                    size={14}
                    aria-hidden="true"
                  />
                </button>
              </div>
            ) : (
              <CellText value={text} />
            )}
          </td>
        );
      })}
    </tr>
  );
});

/**
 * Excel-style worksheet (Figma "Spreadsheet editor"): the selected cell's address and value, a grid with column
 * letters, row numbers and a pinned first row, and sheet tabs. Shows `value`, or reads `src` with SheetJS in a
 * worker. Reading follows zoolander's SpreadsheetRenderer; editing follows the Valyx design app's worksheet editor.
 *
 * Built for large files: up to 500,000 rows and 3 million cells are read, kept packed (sheetCells.ts) and
 * drawn a screenful at a time. A read-only sheet sorts by a column from the button in its first-row cell (or
 * Enter on that cell); long columns sort in a worker. Sorting changes the view only: row numbers, addresses,
 * the value and the download keep the file's order.
 */
export const Spreadsheet = defineComponent({
  name: 'Spreadsheet',
  tier: 'molecule',
  category: 'field',
  propsSchema: SpreadsheetPropsSchema,
  valueSchema: SpreadsheetValueSchema,
  meta: spreadsheetMeta,
  isEmpty: (value) => !value || value.every((sheet) => sheet.rows.every((row) => row.every((cell) => !cell.trim()))),
  render: function SpreadsheetView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled = false,
      readOnly,
      value,
      src,
      fileName,
      format,
      allowEdit,
      activeSheet,
      activeCell,
      visibleRows = DEFAULT_VISIBLE_ROWS,
      allowDownload = true,
      downloadLabel = 'Download Excel',
    } = props;
    const id = useId();

    const [load, setLoad] = useState<Load>(() =>
      value
        ? { status: 'ready', sheets: value.map(({ name, rows }) => sheetOf(name, rows)) }
        : src
          ? { status: 'loading' }
          : { status: 'ready', sheets: [blankSheet()] },
    );
    const [dirty, setDirty] = useState(false);
    // Bumped by "Try again" after a failed load, to read `src` once more.
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
      // `value` is the initial value only; without one, the file is read once per `src` (and per retry).
      if (value || !src) return;
      const controller = new AbortController();
      setLoad({ status: 'loading' });
      loadWorkbook(src, { format, fileName }, controller.signal).then(
        (sheets) => {
          // A sort belongs to the file it was made on.
          requestedRef.current = null;
          setRequested(null);
          setView(null);
          setSorting(null);
          setLoad({ status: 'ready', sheets });
        },
        (error: unknown) => {
          if (!controller.signal.aborted) {
            setLoad({ status: 'error', message: error instanceof Error ? error.message : String(error) });
          }
        },
      );
      return () => controller.abort();
      // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when the file changes or on a retry
    }, [src, format, fileName, attempt]);

    const sheets = load.status === 'ready' ? load.sheets : [];
    const truncated = sheets.some((item) => item.rowsCut || item.columnsCut);
    const tooLargeToEdit =
      truncated ||
      sheets.some((item) => item.cells.rowCount > MAX_EDIT_ROWS || item.cells.columnCount > MAX_EDIT_COLUMNS);
    const editable = Boolean(allowEdit) && !readOnly && !disabled && !tooLargeToEdit;

    const [sheetIndex, setSheetIndex] = useState(0);
    const startedOn = useRef<string | null>(null);
    const [active, setActive] = useState<Address>({ row: 1, column: 0 });
    const [editing, setEditing] = useState<Editing | null>(null);
    // Read by the commit and cancel paths, so the blur that follows Enter or Escape doesn't commit twice.
    const editingRef = useRef(editing);
    editingRef.current = editing;
    const [problem, setProblem] = useState('');

    // Open on `activeSheet` and `activeCell` once the workbook is there, and scroll that cell into view.
    const revealStart = useRef(false);
    useEffect(() => {
      if (load.status !== 'ready' || startedOn.current) return;
      const index = Math.max(0, activeSheet ? load.sheets.findIndex((item) => item.name === activeSheet) : 0);
      const opened = load.sheets[index];
      startedOn.current = opened?.name ?? '';
      setSheetIndex(index);
      const start = startCell(opened?.cells.rowCount ?? 0, activeCell);
      // A cell past what was read (a file cut at the limits) is shown as the nearest one there is.
      setActive({
        row: Math.min(start.row, Math.max(0, (opened?.cells.rowCount ?? 1) - 1)),
        column: Math.min(start.column, Math.max(0, (opened?.cells.columnCount ?? 1) - 1)),
      });
      revealStart.current = Boolean(activeCell);
    }, [load, activeSheet, activeCell]);

    const sheet = sheets[sheetIndex] ?? sheets[0];
    const cells = sheet?.cells ?? NO_CELLS;
    const dataColumns = cells.columnCount;
    const columnCount = Math.max(dataColumns, editable ? EDITABLE_MIN_COLUMNS : 1);
    // Blank rows fill the grid, like a worksheet; an editable sheet keeps one free row to add to.
    const rowCount = Math.min(
      editable ? MAX_EDIT_ROWS : Number.MAX_SAFE_INTEGER,
      Math.max(cells.rowCount + (editable ? 1 : 0), visibleRows),
    );
    const gridHeight = HEADER + (visibleRows - 1) * ROW;
    // Wide enough for the longest row number.
    const rowNumberWidth = Math.max(ROW_NUMBER_WIDTH, Math.ceil(String(rowCount).length * 7.5 + 14));

    // Sorting is a view of a read-only sheet: it never changes the cells, so the value and the download stay
    // as they are. `requested` is the last sort asked for; `view` is the one on screen, which a long column
    // reaches a moment later, from the sort worker.
    const sortable = !editable && !disabled && load.status === 'ready' && cells.rowCount > 2;
    const [requested, setRequested] = useState<Sort | null>(null);
    const requestedRef = useRef(requested);
    const [view, setView] = useState<SortedView | null>(null);
    // The sort the worker is busy with, if any.
    const [sorting, setSorting] = useState<Sort | null>(null);
    const sortCache = useRef(new WeakMap<SheetCells, Map<string, Uint32Array>>());
    const shown = sortable && view && view.sort.sheet === sheetIndex && view.cells === cells ? view : null;
    const order = shown?.order ?? null;
    const rowAt = (row: number) => (order && row >= 1 && row <= order.length ? order[row - 1] : row);
    const wanted = sortable && requested?.sheet === sheetIndex ? requested : null;
    const sortingColumn = wanted && sorting === wanted ? wanted.column : null;

    const scrollRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLTableElement>(null);
    const [viewport, setViewport] = useState({ top: 0, height: gridHeight, width: 0 });
    useLayoutEffect(() => {
      const element = scrollRef.current;
      if (!element) return;
      const update = () =>
        setViewport({
          top: element.scrollTop,
          height: element.clientHeight || gridHeight,
          width: element.clientWidth,
        });
      update();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(update);
      observer.observe(element);
      return () => observer.disconnect();
    }, [gridHeight, load.status]);

    // Widths come from the sheet as opened, so typing doesn't reflow the columns.
    const cellsRef = useRef(cells);
    cellsRef.current = cells;
    const measured = useMemo(
      () => measureColumns(cellsRef.current, columnCount, sortable ? SORT_BUTTON : 0),
      // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure per sheet and when paste adds columns
      [sheet?.name, sheetIndex, columnCount, load.status, sortable],
    );
    const widths = useMemo(
      () => fitColumns(measured, Math.max(0, viewport.width - rowNumberWidth)),
      [measured, viewport.width, rowNumberWidth],
    );
    const tableWidth = rowNumberWidth + widths.reduce((sum, width) => sum + width, 0);

    // Body rows (every row but the pinned first) are virtualised: all are the same height.
    const bodyCount = rowCount - 1;
    const first = Math.max(0, Math.floor(viewport.top / ROW) - OVERSCAN);
    const last = Math.min(bodyCount, Math.ceil((viewport.top + viewport.height - HEADER) / ROW) + OVERSCAN);
    const bodyRows = Array.from({ length: Math.max(0, last - first) }, (_, index) => first + index + 1);

    // `active` is where the selection is on screen; `fileCell` is the file's cell shown there.
    const cellId = (address: Address) => `${id}-${address.row}-${address.column}`;
    const fileCell = { row: rowAt(active.row), column: active.column };
    const address = `${columnLetter(fileCell.column)}${fileCell.row + 1}`;
    const activeValue = cells.text(fileCell.row, fileCell.column);

    /** Keeps the selected cell in view under the sticky letters, pinned row and row numbers. */
    const reveal = (target: Address) => {
      const element = scrollRef.current;
      if (!element) return;
      if (target.row > 0) {
        const top = HEADER + (target.row - 1) * ROW;
        const height = element.clientHeight || gridHeight;
        if (top < element.scrollTop + HEADER) element.scrollTop = top - HEADER;
        else if (top + ROW > element.scrollTop + height) element.scrollTop = top + ROW - height;
      }
      const left = widths.slice(0, target.column).reduce((sum, width) => sum + width, 0);
      const right = left + (widths[target.column] ?? 0);
      const width = element.clientWidth - rowNumberWidth;
      if (left < element.scrollLeft) element.scrollLeft = left;
      else if (width > 0 && right > element.scrollLeft + width) element.scrollLeft = right - width;
    };

    const select = (target: Address) => {
      const next = {
        row: Math.max(0, Math.min(rowCount - 1, target.row)),
        column: Math.max(0, Math.min(columnCount - 1, target.column)),
      };
      setActive(next);
      reveal(next);
    };

    useLayoutEffect(() => {
      if (!revealStart.current || !scrollRef.current) return;
      revealStart.current = false;
      reveal(active);
    });

    /** Writes cells into the open sheet and sends the whole workbook. */
    const write = (at: Address, block: string[][]) => {
      if (load.status !== 'ready') return false;
      const nextRows = writeBlock(toRows(cells), at, block);
      if (!nextRows) {
        setProblem(
          `That goes past an editable sheet’s ${formatCount(MAX_EDIT_ROWS)} rows or ${MAX_EDIT_COLUMNS} columns.`,
        );
        return false;
      }
      const next = load.sheets.map((item, index) => (index === sheetIndex ? sheetOf(item.name, nextRows) : item));
      setLoad({ status: 'ready', sheets: next });
      setDirty(true);
      setProblem('');
      ctx.emit(
        next.map((item) => ({ name: item.name, rows: tidyRows(toRows(item.cells)) })),
        'commit',
      );
      return true;
    };

    /** Shows `next` (null: the file's order). Short columns sort at once; long ones in the sort worker. */
    const requestSort = (next: Sort | null) => {
      requestedRef.current = next;
      setRequested(next);
      setSorting(null);
      setProblem('');
      if (!next) {
        setView(null);
        return;
      }
      const source = cells;
      let cache = sortCache.current.get(source);
      if (!cache) {
        cache = new Map();
        sortCache.current.set(source, cache);
      }
      const key = `${next.column}:${next.direction}`;
      const cached = cache.get(key);
      if (cached) {
        setView({ sort: next, order: cached, cells: source });
        return;
      }
      const remember = (sorted: Uint32Array) => {
        cache.set(key, sorted);
        if (cache.size > SORT_CACHE_SIZE) cache.delete(cache.keys().next().value!);
      };
      const column = source.sortColumn(next.column);
      if (column.starts.length <= SYNC_SORT_ROWS) {
        const sorted = sortColumnOrder(column, next.direction);
        remember(sorted);
        setView({ sort: next, order: sorted, cells: source });
        return;
      }
      setSorting(next);
      sortInWorker(column, next.direction).then(
        (sorted) => {
          remember(sorted);
          if (requestedRef.current !== next) return;
          setView({ sort: next, order: sorted, cells: source });
          setSorting(null);
        },
        () => {
          if (requestedRef.current !== next) return;
          setProblem('Couldn’t sort this column.');
          requestedRef.current = null;
          setRequested(null);
          setSorting(null);
        },
      );
    };

    /** Ascending, then descending, then the file's order. */
    const toggleSort = (column: number) => {
      const current = wanted?.column === column ? wanted.direction : null;
      const direction: SortDirection | null = !current ? 'ascending' : current === 'ascending' ? 'descending' : null;
      requestSort(direction ? { sheet: sheetIndex, column, direction } : null);
    };

    const startEditing = (draft: string, where: 'cell' | 'bar' = 'cell') => {
      if (editable) setEditing({ draft, in: where });
    };

    const finishEditing = (move?: Address, keepFocus = true) => {
      const current = editingRef.current;
      if (!current) return;
      editingRef.current = null;
      if (current.draft !== activeValue) write(fileCell, [[current.draft]]);
      setEditing(null);
      if (move) select({ row: active.row + move.row, column: active.column + move.column });
      if (keepFocus) gridRef.current?.focus();
    };

    const cancelEditing = () => {
      editingRef.current = null;
      setEditing(null);
      gridRef.current?.focus();
    };

    const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
      if (event.target !== event.currentTarget || event.nativeEvent.isComposing) return;
      const jump = Math.max(1, visibleRows - 2);
      const moves: Record<string, Address> = {
        ArrowUp: { row: active.row - 1, column: active.column },
        ArrowDown: { row: active.row + 1, column: active.column },
        ArrowLeft: { row: active.row, column: active.column - 1 },
        ArrowRight: { row: active.row, column: active.column + 1 },
        PageUp: { row: active.row - jump, column: active.column },
        PageDown: { row: active.row + jump, column: active.column },
        Home: event.ctrlKey || event.metaKey ? { row: 0, column: 0 } : { row: active.row, column: 0 },
        End:
          event.ctrlKey || event.metaKey
            ? { row: Math.max(0, cells.rowCount - 1), column: columnCount - 1 }
            : { row: active.row, column: columnCount - 1 },
      };
      const move = moves[event.key];
      if (move) {
        event.preventDefault();
        select(move);
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (sortable && active.row === 0 && active.column < dataColumns && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        toggleSort(active.column);
        return;
      }
      if (!editable) return;
      if (event.key === 'Enter' || event.key === 'F2') {
        event.preventDefault();
        startEditing(activeValue);
      } else if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        if (activeValue) write(fileCell, [['']]);
      } else if (event.key.length === 1) {
        // Typing over a cell replaces it, as in Excel.
        event.preventDefault();
        startEditing(event.key);
      }
    };

    const onEditorKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelEditing();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        finishEditing(editing?.in === 'bar' ? undefined : { row: event.shiftKey ? -1 : 1, column: 0 });
      } else if (event.key === 'Tab' && editing?.in === 'cell') {
        event.preventDefault();
        finishEditing({ row: 0, column: event.shiftKey ? -1 : 1 });
      }
    };

    // Rows get one stable set of actions that always run this render's handlers.
    const latest = useRef({ startEditing, finishEditing, onEditorKeyDown, toggleSort, editing, disabled, active });
    latest.current = { startEditing, finishEditing, onEditorKeyDown, toggleSort, editing, disabled, active };
    const actions = useMemo<RowActions>(
      () => ({
        pointerDown: (target, event) => {
          const { disabled: off, editing: open, finishEditing: finish, active: current } = latest.current;
          if (off) return;
          // A press inside the open editor stays in it.
          if (open && (target.row !== current.row || target.column !== current.column)) finish(undefined, false);
          setActive(target);
          if (event.detail > 1) event.preventDefault();
        },
        doubleClick: (text) => {
          if (!latest.current.disabled) latest.current.startEditing(text);
        },
        editorChange: (draft) => setEditing({ draft, in: 'cell' }),
        editorKeyDown: (event) => latest.current.onEditorKeyDown(event),
        editorBlur: () => latest.current.finishEditing(undefined, false),
        sort: (column) => {
          latest.current.toggleSort(column);
          gridRef.current?.focus();
        },
      }),
      [],
    );

    const onPaste = (event: ClipboardEvent<HTMLTableElement>) => {
      if (!editable || event.target !== event.currentTarget) return;
      const text = event.clipboardData.getData('text/plain');
      if (!text) return;
      event.preventDefault();
      write(fileCell, parseClipboard(text));
    };

    const onCopy = (event: ClipboardEvent<HTMLTableElement>) => {
      if (event.target !== event.currentTarget || window.getSelection()?.toString()) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', activeValue);
    };

    const openSheet = (index: number) => {
      if (index === sheetIndex) return;
      finishEditing(undefined, false);
      setSheetIndex(index);
      requestSort(null);
      setActive(startCell(sheets[index]?.cells.rowCount ?? 0));
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
        scrollRef.current.scrollLeft = 0;
      }
    };

    const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      const next =
        event.key === 'ArrowRight'
          ? (index + 1) % sheets.length
          : event.key === 'ArrowLeft'
            ? (index - 1 + sheets.length) % sheets.length
            : event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? sheets.length - 1
                : null;
      if (next === null) return;
      event.preventDefault();
      openSheet(next);
      document.getElementById(`${id}-tab-${next}`)?.focus();
    };

    const download = async () => {
      setProblem('');
      try {
        await downloadWorkbook(
          sheets.map((item) => ({ name: item.name, rows: tidyRows(toRows(item.cells)) })),
          dirty || !fileName ? editedFileName(fileName) : fileName.replace(/\.(xls|csv)$/i, '.xlsx'),
        );
      } catch {
        setProblem('Couldn’t make the Excel file.');
      }
    };

    // The original file downloads as it is; edited sheets, or sheets given as `value`, are saved as .xlsx.
    const icon = <Icon icon={DownloadIcon} size={16} aria-hidden="true" />;
    let downloadButton: ReactNode = null;
    if (allowDownload && src && !dirty && !value) {
      downloadButton = disabled ? null : (
        <ButtonBase asChild variant="secondary" size="icon-sm">
          <a href={src} download={fileName ?? ''} aria-label={downloadLabel} title={downloadLabel}>
            {icon}
          </a>
        </ButtonBase>
      );
    } else if (allowDownload && load.status === 'ready') {
      downloadButton = (
        <ButtonBase
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={downloadLabel}
          title={downloadLabel}
          disabled={disabled}
          onClick={download}
        >
          {icon}
        </ButtonBase>
      );
    }

    const limitNotice =
      sheet &&
      (sheet.rowsCut && cells.rowCount === 0
        ? 'none of this sheet: it is past what can be shown here'
        : [
            sheet.rowsCut &&
              `the first ${formatCount(cells.rowCount)} of ${
                sheet.totalRows === null ? `more than ${formatCount(cells.rowCount)}` : formatCount(sheet.totalRows)
              } rows`,
            sheet.columnsCut && `the first ${MAX_COLUMNS} of ${formatCount(sheet.totalColumns)} columns`,
          ]
            .filter(Boolean)
            .join(' and '));
    const editNotice =
      allowEdit && !readOnly && !disabled && tooLargeToEdit
        ? truncated
          ? 'Editing is off for files this large.'
          : `Editing is off for sheets over ${formatCount(MAX_EDIT_ROWS)} rows or ${MAX_EDIT_COLUMNS} columns.`
        : '';

    const sortName = (column: number) => cells.text(0, column).trim() || `column ${columnLetter(column)}`;
    const sortStatus =
      sortingColumn !== null
        ? `Sorting by ${sortName(sortingColumn)}…`
        : shown
          ? `Sorted by ${sortName(shown.sort.column)}, ${shown.sort.direction}.`
          : '';

    const rowElement = (row: number) => {
      const selected = row === active.row;
      return (
        <SheetRow
          key={row}
          id={id}
          row={row}
          fileRow={rowAt(row)}
          cells={cells}
          widths={widths}
          selectedColumn={selected ? active.column : -1}
          editing={selected ? editing : null}
          disabled={disabled}
          sortableColumns={row === 0 && sortable ? dataColumns : 0}
          sortColumn={row === 0 ? (shown?.sort.column ?? null) : null}
          sortDirection={row === 0 ? (shown?.sort.direction ?? null) : null}
          sortingColumn={row === 0 ? sortingColumn : null}
          actions={actions}
        />
      );
    };

    const padTop = first * ROW;
    const padBottom = (bodyCount - last) * ROW;

    let body: ReactNode;
    if (load.status === 'loading') {
      body = (
        <div
          role="status"
          style={{ height: gridHeight }}
          className="flex items-center justify-center text-p-xs text-muted-foreground"
        >
          Loading spreadsheet…
        </div>
      );
    } else if (load.status === 'error') {
      body = (
        <div
          role="alert"
          style={{ height: gridHeight }}
          className="flex flex-col items-center justify-center gap-1 px-6 text-center"
        >
          <p className="text-p-sm font-medium text-neutral-700 dark:text-foreground">Couldn’t show this spreadsheet</p>
          <p className="text-p-xs text-muted-foreground">{load.message}</p>
          <ButtonBase
            type="button"
            variant="secondary"
            size="sm"
            className="mt-2"
            disabled={disabled}
            onClick={() => setAttempt((count) => count + 1)}
          >
            Try again
          </ButtonBase>
        </div>
      );
    } else {
      body = (
        <div
          ref={scrollRef}
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${sheetIndex}`}
          style={{ height: gridHeight }}
          className="overflow-auto"
          onScroll={(event) => {
            const top = event.currentTarget.scrollTop;
            // Re-render only when another row reaches the top: rows in between draw the same.
            setViewport((current) =>
              Math.floor(current.top / ROW) === Math.floor(top / ROW) ? current : { ...current, top },
            );
          }}
        >
          <table
            ref={gridRef}
            role="grid"
            tabIndex={disabled ? -1 : 0}
            aria-label={sheet?.name}
            aria-describedby={description ? `${id}-description` : undefined}
            aria-readonly={!editable}
            aria-disabled={disabled || undefined}
            aria-busy={sortingColumn !== null || undefined}
            aria-rowcount={rowCount + 1}
            aria-colcount={columnCount + 1}
            aria-activedescendant={disabled ? undefined : cellId(active)}
            style={{ width: tableWidth }}
            className="group table-fixed border-separate border-spacing-0 text-p-xs text-neutral-700 tabular-nums outline-none dark:text-foreground"
            onKeyDown={onGridKeyDown}
            onPaste={onPaste}
            onCopy={onCopy}
          >
            <colgroup>
              <col style={{ width: rowNumberWidth }} />
              {widths.map((width, column) => (
                <col key={column} style={{ width }} />
              ))}
            </colgroup>
            <thead>
              <tr aria-rowindex={1} style={{ height: LETTER_ROW }}>
                <td aria-hidden="true" className={cn(headerCell, 'sticky start-0 top-0 z-40')} />
                {widths.map((_, column) => (
                  <th
                    key={column}
                    scope="col"
                    aria-colindex={column + 2}
                    className={cn(
                      headerCell,
                      'sticky top-0 z-30 px-1 text-start font-medium text-neutral-600 dark:text-muted-foreground',
                    )}
                  >
                    {columnLetter(column)}
                  </th>
                ))}
              </tr>
              {rowElement(0)}
            </thead>
            <tbody>
              {padTop > 0 && <tr aria-hidden="true" style={{ height: padTop }} />}
              {bodyRows.map(rowElement)}
              {padBottom > 0 && <tr aria-hidden="true" style={{ height: padBottom }} />}
            </tbody>
          </table>
        </div>
      );
    }

    const barValue = editing ? editing.draft : activeValue;

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
        end={downloadButton}
      >
        <div
          data-slot="spreadsheet"
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-label={label ? undefined : (fileName ?? 'Spreadsheet')}
          role="group"
          className="min-w-0 overflow-hidden rounded-control border border-border bg-background"
        >
          <div className="flex h-10 border-b border-border bg-muted">
            <output
              aria-label="Selected cell"
              className="flex w-14 shrink-0 items-center justify-center text-p-xs font-medium text-neutral-700 dark:text-foreground"
            >
              {load.status === 'ready' ? address : ''}
            </output>
            <InputBase
              aria-label="Selected cell value"
              value={load.status === 'ready' ? barValue : ''}
              readOnly={!editable}
              disabled={disabled || load.status !== 'ready'}
              spellCheck={false}
              autoComplete="off"
              className="h-full rounded-none border-0 border-s border-border px-3 py-0 text-p-xs text-neutral-700 focus-visible:border-border focus-visible:ring-inset disabled:bg-background disabled:text-neutral-700 disabled:opacity-100 dark:text-foreground"
              onChange={(event) => startEditing(event.currentTarget.value, 'bar')}
              onKeyDown={onEditorKeyDown}
              onBlur={() => {
                if (editing?.in === 'bar') finishEditing(undefined, false);
              }}
            />
          </div>
          {body}
          {load.status === 'ready' && (
            <div
              role="tablist"
              aria-label="Worksheets"
              className="flex h-[35px] overflow-x-auto border-t border-border bg-muted ps-3"
            >
              {sheets.map((item, index) => {
                const selected = index === sheetIndex;
                return (
                  <button
                    key={`${item.name}-${index}`}
                    id={`${id}-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={selected ? `${id}-panel` : undefined}
                    tabIndex={selected ? 0 : -1}
                    disabled={disabled && !selected}
                    className={cn(
                      'h-full shrink-0 cursor-pointer px-3 text-p-xs font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-inset',
                      selected
                        ? 'bg-background text-neutral-700 shadow-[inset_0_-2px_0_var(--color-brand-500)] dark:text-foreground'
                        : 'text-neutral-600 hover:text-neutral-700 dark:text-muted-foreground dark:hover:text-foreground',
                    )}
                    onClick={() => openSheet(index)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {sortable && (
          <span role="status" className="sr-only">
            {sortStatus}
          </span>
        )}
        {(limitNotice || editNotice) && (
          <p className="text-p-xs text-muted-foreground">
            {limitNotice && `Showing ${limitNotice}. Download the file to see everything.`}
            {limitNotice && editNotice && ' '}
            {editNotice}
          </p>
        )}
        {problem && (
          <p role="alert" className="text-p-xs text-danger-600">
            {problem}
          </p>
        )}
      </FieldFrame>
    );
  },
});
