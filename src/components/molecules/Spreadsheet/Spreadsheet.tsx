import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import {
  SpreadsheetPropsSchema,
  SpreadsheetValueSchema,
  spreadsheetMeta,
  type SpreadsheetValue,
} from './Spreadsheet.schema';
import {
  MAX_COLUMNS,
  MAX_ROWS,
  columnLetter,
  downloadWorkbook,
  editedFileName,
  loadWorkbook,
  parseAddress,
  parseClipboard,
  resolveLink,
  tidyRows,
  type LinkTarget,
  type LoadedSheet,
} from './spreadsheetFile';
import { DownloadIcon, Icon } from '@/icons';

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

type Address = { row: number; column: number };
type Load = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; sheets: LoadedSheet[] };

const blankSheet = (): LoadedSheet => ({ name: 'Sheet1', rows: [], totalRows: 0, totalColumns: 0, truncated: false });

function fromValue(value: SpreadsheetValue): LoadedSheet[] {
  return value.map(({ name, rows }) => {
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    return {
      name,
      rows: rows.map((row) => Array.from({ length: width }, (_, column) => row[column] ?? '')),
      totalRows: rows.length,
      totalColumns: width,
      truncated: false,
    };
  });
}

const cellText = (rows: readonly string[][], { row, column }: Address) => rows[row]?.[column] ?? '';

const widest = (rows: readonly string[][]) => rows.reduce((max, row) => Math.max(max, row.length), 0);

/** "'Annex 1'!A1" or "https://…", for the link's tooltip and description. */
function linkLabel(link: LinkTarget) {
  if (link.kind === 'url') return link.href;
  const cell = `${columnLetter(link.column)}${link.row + 1}`;
  return link.sheet === null ? cell : `${link.sheet}!${cell}`;
}

/** The cell to start on: the given address, else A2 (the first cell under the pinned row), else A1. */
function startCell(rows: readonly string[][], address?: string): Address {
  const parsed = address ? parseAddress(address) : null;
  if (parsed) return parsed;
  return { row: rows.length > 1 ? 1 : 0, column: 0 };
}

/** Copies `block` into `rows` at `at`, growing the sheet as needed. Null when it would pass the limits. */
function writeBlock(rows: readonly string[][], at: Address, block: readonly string[][]): string[][] | null {
  const endRow = at.row + block.length;
  const endColumn = at.column + block.reduce((max, line) => Math.max(max, line.length), 0);
  if (endRow > MAX_ROWS || endColumn > MAX_COLUMNS) return null;
  const width = Math.max(rows[0]?.length ?? 0, ...rows.map((row) => row.length), endColumn);
  return Array.from({ length: Math.max(rows.length, endRow) }, (_, row) => {
    const cells = Array.from({ length: width }, (_, column) => rows[row]?.[column] ?? '');
    const line = block[row - at.row];
    if (line) cells.splice(at.column, line.length, ...line);
    return cells;
  });
}

/** Text widths at the cells' font (12px), so columns fit their content and don't jump while scrolling. */
function measureColumns(rows: readonly string[][], columnCount: number): number[] {
  const context = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1).getContext('2d') : null;
  if (context) context.font = `400 12px ${getComputedStyle(document.body).fontFamily}`;
  const measure = (text: string) => (context ? context.measureText(text).width : text.length * 7);
  return Array.from({ length: columnCount }, (_, column) => {
    const widest = rows.reduce((max, row) => {
      const text = row[column];
      return text ? Math.max(max, measure(text.split(/\r?\n/).join(' ↵ '))) : max;
    }, 0);
    return Math.min(MAX_COLUMN_WIDTH, Math.max(MIN_COLUMN_WIDTH, Math.ceil(widest + CELL_PADDING)));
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

/**
 * Excel-style worksheet (Figma "Spreadsheet editor"): the selected cell's address and value, a grid with column
 * letters, row numbers and a pinned first row, and sheet tabs. Shows `value`, or reads `src` with SheetJS.
 * Reading follows zoolander's SpreadsheetRenderer; editing follows the Valyx design app's worksheet editor.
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
      disabled,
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
        ? { status: 'ready', sheets: fromValue(value) }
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
        (sheets) => setLoad({ status: 'ready', sheets }),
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
    const truncated = sheets.some((sheet) => sheet.truncated);
    const editable = Boolean(allowEdit) && !readOnly && !disabled && !truncated;

    const [sheetIndex, setSheetIndex] = useState(0);
    const startedOn = useRef<string | null>(null);
    const [active, setActive] = useState<Address>({ row: 1, column: 0 });
    const [editing, setEditing] = useState<{ draft: string; in: 'cell' | 'bar' } | null>(null);
    // Read by the commit and cancel paths, so the blur that follows Enter or Escape doesn't commit twice.
    const editingRef = useRef(editing);
    editingRef.current = editing;
    const [problem, setProblem] = useState('');

    // Open on `activeSheet` and `activeCell` once the workbook is there.
    useEffect(() => {
      if (load.status !== 'ready' || startedOn.current) return;
      const index = Math.max(0, activeSheet ? load.sheets.findIndex((sheet) => sheet.name === activeSheet) : 0);
      startedOn.current = load.sheets[index]?.name ?? '';
      setSheetIndex(index);
      setActive(startCell(load.sheets[index]?.rows ?? [], activeCell));
    }, [load, activeSheet, activeCell]);

    const sheet = sheets[sheetIndex] ?? sheets[0];
    const rows = useMemo(() => sheet?.rows ?? [], [sheet]);
    /** The grid's size for a sheet: blank rows fill it, like a worksheet; an editable sheet keeps a free row to add to. */
    const extent = (sheetRows: readonly string[][]) => ({
      rowCount: Math.min(MAX_ROWS, Math.max(sheetRows.length + (editable ? 1 : 0), visibleRows)),
      columnCount: Math.max(widest(sheetRows), editable ? EDITABLE_MIN_COLUMNS : 1),
    });
    const { rowCount, columnCount } = extent(rows);
    const linkAt = ({ row, column }: Address) => {
      const target = sheet?.links?.[`${columnLetter(column)}${row + 1}`];
      return target ? resolveLink(target) : null;
    };
    const gridHeight = HEADER + (visibleRows - 1) * ROW;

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
    const rowsRef = useRef(rows);
    rowsRef.current = rows;
    const measured = useMemo(
      () => measureColumns(rowsRef.current, columnCount),
      // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure per sheet and when paste adds columns
      [sheet?.name, sheetIndex, columnCount, load.status],
    );
    const widths = fitColumns(measured, Math.max(0, viewport.width - ROW_NUMBER_WIDTH));
    const tableWidth = ROW_NUMBER_WIDTH + widths.reduce((sum, width) => sum + width, 0);

    // Body rows (every row but the pinned first) are virtualised: all are the same height.
    const bodyCount = rowCount - 1;
    const first = Math.max(0, Math.floor(viewport.top / ROW) - OVERSCAN);
    const last = Math.min(bodyCount, Math.ceil((viewport.top + viewport.height - HEADER) / ROW) + OVERSCAN);
    const bodyRows = Array.from({ length: Math.max(0, last - first) }, (_, index) => first + index + 1);

    const cellId = (address: Address) => `${id}-${address.row}-${address.column}`;
    const address = `${columnLetter(active.column)}${active.row + 1}`;
    const activeValue = cellText(rows, active);

    /** Keeps the selected cell in view under the sticky letters, pinned row and row numbers. */
    const reveal = useCallback(
      (target: Address) => {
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
        const width = element.clientWidth - ROW_NUMBER_WIDTH;
        if (left < element.scrollLeft) element.scrollLeft = left;
        else if (width > 0 && right > element.scrollLeft + width) element.scrollLeft = right - width;
      },
      [gridHeight, widths],
    );

    // A cell to bring into view once the grid has drawn it: a sheet opened by a link has new column widths.
    const revealNext = useRef<Address | null>(null);
    useLayoutEffect(() => {
      const target = revealNext.current;
      const element = scrollRef.current;
      if (!target || !element) return;
      revealNext.current = null;
      reveal(target);
      // Draw the rows there now, not on the scroll event that follows.
      const top = element.scrollTop;
      setViewport((current) => (current.top === top ? current : { ...current, top }));
    }, [active, reveal]);

    const select = (target: Address) => {
      const next = {
        row: Math.max(0, Math.min(rowCount - 1, target.row)),
        column: Math.max(0, Math.min(columnCount - 1, target.column)),
      };
      setActive(next);
      reveal(next);
    };

    /** Writes cells into the open sheet and sends the whole workbook. */
    const write = (at: Address, block: string[][]) => {
      if (load.status !== 'ready') return false;
      const nextRows = writeBlock(rows, at, block);
      if (!nextRows) {
        setProblem(`That goes past this sheet’s ${MAX_ROWS} rows or ${MAX_COLUMNS} columns.`);
        return false;
      }
      const next = load.sheets.map((item, index) =>
        index === sheetIndex ? { ...item, rows: nextRows, totalRows: nextRows.length } : item,
      );
      setLoad({ status: 'ready', sheets: next });
      setDirty(true);
      setProblem('');
      ctx.emit(
        next.map((item) => ({ name: item.name, rows: tidyRows(item.rows) })),
        'commit',
      );
      return true;
    };

    const startEditing = (draft: string, where: 'cell' | 'bar' = 'cell') => {
      if (editable) setEditing({ draft, in: where });
    };

    const finishEditing = (move?: Address, keepFocus = true) => {
      const current = editingRef.current;
      if (!current) return;
      editingRef.current = null;
      if (current.draft !== activeValue) write(active, [[current.draft]]);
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
            ? { row: Math.max(0, rows.length - 1), column: columnCount - 1 }
            : { row: active.row, column: columnCount - 1 },
      };
      const move = moves[event.key];
      if (move) {
        event.preventDefault();
        select(move);
        return;
      }
      // Enter follows a link; where Enter edits, Ctrl or ⌘ + Enter does.
      const link = linkAt(active);
      if (
        link &&
        event.key === 'Enter' &&
        !event.altKey &&
        !event.shiftKey &&
        (!editable || event.ctrlKey || event.metaKey)
      ) {
        event.preventDefault();
        followLink(link);
        return;
      }
      if (!editable || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Enter' || event.key === 'F2') {
        event.preventDefault();
        startEditing(activeValue);
      } else if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        if (activeValue) write(active, [['']]);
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

    const onPaste = (event: ClipboardEvent<HTMLTableElement>) => {
      if (!editable || event.target !== event.currentTarget) return;
      const text = event.clipboardData.getData('text/plain');
      if (!text) return;
      event.preventDefault();
      write(active, parseClipboard(text));
    };

    const onCopy = (event: ClipboardEvent<HTMLTableElement>) => {
      if (event.target !== event.currentTarget || window.getSelection()?.toString()) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', activeValue);
    };

    /** Opens a worksheet on its first cell, or on `target` (a link's cell), and brings that cell into view. */
    const openSheet = (index: number, target?: Address) => {
      if (index === sheetIndex && !target) return;
      finishEditing(undefined, false);
      const there = sheets[index];
      const thereRows = there?.rows ?? [];
      const cell = target ?? startCell(thereRows);
      const size = extent(thereRows);
      const next = {
        row: Math.min(cell.row, size.rowCount - 1),
        column: Math.min(cell.column, size.columnCount - 1),
      };
      // A link into the part of a large file that isn't read lands on the nearest cell shown, and says so.
      const cut = there?.truncated && (cell.row >= thereRows.length || cell.column >= widest(thereRows));
      setProblem(
        cut
          ? `${columnLetter(cell.column)}${cell.row + 1} on “${there.name}” is past what this preview shows. Download the file to see it.`
          : '',
      );
      if (index !== sheetIndex) {
        setSheetIndex(index);
        if (scrollRef.current) {
          scrollRef.current.scrollTop = 0;
          scrollRef.current.scrollLeft = 0;
        }
      }
      setActive(next);
      revealNext.current = next;
    };

    /** Follows a cell's hyperlink, as a click does in Excel: to a cell of this workbook, or a web page in a new tab. */
    const followLink = (link: LinkTarget) => {
      if (link.kind === 'url') {
        window.open(link.href, '_blank', 'noopener,noreferrer');
        return;
      }
      const name = link.sheet?.toLowerCase();
      // Excel matches sheet names regardless of case.
      const index = name === undefined ? sheetIndex : sheets.findIndex((item) => item.name.toLowerCase() === name);
      if (index < 0) {
        setProblem(`This link goes to the sheet “${link.sheet}”, which isn’t in this file.`);
        return;
      }
      openSheet(index, { row: link.row, column: link.column });
      // Show the opened sheet's tab when the tabs scroll, without scrolling the page around the grid.
      const tab = document.getElementById(`${id}-tab-${index}`);
      const strip = tab?.parentElement;
      if (tab && strip) {
        const [inner, outer] = [tab.getBoundingClientRect(), strip.getBoundingClientRect()];
        if (inner.left < outer.left) strip.scrollLeft -= outer.left - inner.left;
        else if (inner.right > outer.right) strip.scrollLeft += inner.right - outer.right;
      }
      gridRef.current?.focus();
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
          sheets.map((item) => ({ name: item.name, rows: tidyRows(item.rows) })),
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
      sheet?.truncated &&
      [
        rows.length >= MAX_ROWS &&
          `the first ${MAX_ROWS} of ${sheet.totalRows?.toLocaleString('en-US') ?? `more than ${MAX_ROWS}`} rows`,
        sheet.totalColumns > MAX_COLUMNS && `the first ${MAX_COLUMNS} of ${sheet.totalColumns} columns`,
      ]
        .filter(Boolean)
        .join(' and ');

    const renderRow = (row: number) => {
      const pinned = row === 0;
      const sticky = pinned ? { top: LETTER_ROW } : undefined;
      return (
        <tr key={row} aria-rowindex={row + 2} style={{ height: pinned ? PINNED_ROW : ROW }}>
          <th
            scope="row"
            style={sticky}
            className={cn(
              headerCell,
              'sticky start-0 text-center text-neutral-600 dark:text-muted-foreground',
              pinned ? 'z-30' : 'z-10',
            )}
          >
            {row + 1}
          </th>
          {widths.map((_, column) => {
            const here = { row, column };
            const selected = row === active.row && column === active.column;
            const text = cellText(rows, here);
            const link = text ? linkAt(here) : null;
            return (
              <td
                key={column}
                id={cellId(here)}
                role="gridcell"
                aria-colindex={column + 2}
                aria-selected={selected}
                aria-describedby={link ? `${cellId(here)}-link` : undefined}
                style={sticky}
                className={cn(
                  'truncate border-b border-e border-border px-2 whitespace-nowrap',
                  pinned ? 'sticky z-20 bg-muted' : 'bg-background',
                  selected &&
                    'relative bg-brand-50 group-focus:ring-2 group-focus:ring-brand-500 group-focus:ring-inset dark:bg-muted',
                  selected && pinned && 'sticky',
                  !disabled && 'cursor-cell',
                )}
                onMouseDown={(event) => {
                  if (disabled) return;
                  if (editing && !selected) finishEditing(undefined, false);
                  setActive(here);
                  if (event.detail > 1) event.preventDefault();
                }}
                onDoubleClick={() => {
                  if (!disabled) startEditing(text);
                }}
              >
                {selected && editing?.in === 'cell' ? (
                  <input
                    ref={(input) => input?.focus()}
                    aria-label={`Edit ${columnLetter(column)}${row + 1}`}
                    value={editing.draft}
                    spellCheck={false}
                    autoComplete="off"
                    className="absolute inset-0 size-full border-0 bg-background px-2 text-p-xs text-neutral-700 outline-none ring-2 ring-brand-500 ring-inset dark:text-foreground"
                    onFocus={(event) => {
                      const end = event.currentTarget.value.length;
                      event.currentTarget.setSelectionRange(end, end);
                    }}
                    onChange={(event) => setEditing({ draft: event.currentTarget.value, in: 'cell' })}
                    onKeyDown={onEditorKeyDown}
                    onBlur={() => finishEditing(undefined, false)}
                  />
                ) : link ? (
                  // Clicking the text follows the link, as in Excel; Enter does it from the keyboard.
                  <span
                    title={`${link.kind === 'url' ? 'Open' : 'Go to'} ${linkLabel(link)}`}
                    className={cn(
                      'text-brand-600 underline underline-offset-2 dark:text-brand-200',
                      !disabled && 'cursor-pointer',
                    )}
                    onClick={() => {
                      if (!disabled) followLink(link);
                    }}
                  >
                    <CellText value={text} />
                    {/* Hidden, so it describes the cell without joining its name. */}
                    <span id={`${cellId(here)}-link`} hidden>
                      Link to {linkLabel(link)}
                    </span>
                  </span>
                ) : (
                  <CellText value={text} />
                )}
              </td>
            );
          })}
        </tr>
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
            setViewport((current) => (current.top === top ? current : { ...current, top }));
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
              <col style={{ width: ROW_NUMBER_WIDTH }} />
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
              {renderRow(0)}
            </thead>
            <tbody>
              {padTop > 0 && <tr aria-hidden="true" style={{ height: padTop }} />}
              {bodyRows.map(renderRow)}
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
        {limitNotice && (
          <p className="text-p-xs text-muted-foreground">
            Showing {limitNotice}. Download the file to see everything.
            {allowEdit && !readOnly && !disabled && ' Editing is off for files this large.'}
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
