import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent } from '@/contract';
import { resolveFormat } from '@/lib/spreadsheetFormat';
import { cn } from '@/lib/utils';
import { SelectionAnchor } from './SelectionAnchor';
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
  resolveLink,
  tidyRows,
  type LinkTarget,
  type LoadedSheet,
} from './spreadsheetFile';
import { describeSelection, headingOf, selectionText } from './selectionText';
import { LETTER_ROW, PICKER_WIDTH, PINNED_ROW, ROW, ROW_NUMBER_WIDTH, SCROLLBAR, gridHeightFor } from './gridSizes';
import type { Address, Grid, GridOptions } from './univerGrid';
import { DownloadIcon, Icon } from '@/icons';

const MIN_COLUMN_WIDTH = 64;
const MAX_COLUMN_WIDTH = 320;
const CELL_PADDING = 21; // 8px each side, the border and room for wider digits than the canvas measures
const SORT_BUTTON = 22;
const DEFAULT_VISIBLE_ROWS = 9;
const EDITABLE_MIN_COLUMNS = 4;
/** Blank rows an editable sheet offers under its data. */
const SPARE_ROWS = 100;

/** Rows picked in each worksheet, as indexes into its `rows`. */
type Picked = Record<number, readonly number[]>;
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

/** Text widths at the cells' font (12px), so columns fit their content and don't jump while scrolling. */
function measureColumns(rows: readonly string[][], columnCount: number, headingExtra: number): number[] {
  const context = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1).getContext('2d') : null;
  if (context) context.font = `400 12px ${getComputedStyle(document.body).fontFamily}`;
  const measure = (text: string) => (context ? context.measureText(text).width : text.length * 7);
  return Array.from({ length: columnCount }, (_, column) => {
    const widest = rows.reduce((max, row, index) => {
      const text = row[column];
      if (!text) return max;
      return Math.max(max, measure(text.split(/\r?\n/).join(' ↵ ')) + (index === 0 ? headingExtra : 0));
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

const isDark = () => document.documentElement.classList.contains('dark');

// Loaded on first use, so Univer stays out of the main bundle.
const loadGrid = () => import('./univerGrid');

/**
 * Excel-style worksheet (Figma "Spreadsheet editor"): the selected cell's address and value, a grid with column
 * letters, row numbers and a pinned first row, and sheet tabs. Shows `value`, or reads `src` with SheetJS; Univer
 * draws the grid (univerGrid.ts). Sorting and filtering are ways to look at the sheet: rows keep the file's numbers and
 * order in everything this sends. Reading follows zoolander's SpreadsheetRenderer.
 */
export const Spreadsheet = defineComponent({
  name: 'Spreadsheet',
  tier: 'molecule',
  category: 'field',
  propsSchema: SpreadsheetPropsSchema,
  valueSchema: SpreadsheetValueSchema,
  meta: spreadsheetMeta,
  isEmpty: (value) => !value || value.every((sheet) => sheet.rows.every((row) => row.every((cell) => !cell.trim()))),
  validateValue: (value, props) =>
    props.required && props.allowSelectRows && !value.some((sheet) => sheet.selectedRows?.length)
      ? [{ path: '/', message: 'Select at least one row.' }]
      : [],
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
      allowSortAndFilter = true,
      allowSelectRows,
      allowAsk,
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

    const canSelectRows = Boolean(allowSelectRows) && !readOnly && !disabled;
    const sortAndFilter = allowSortAndFilter && !editable && !disabled;
    const rowNumberWidth = canSelectRows ? PICKER_WIDTH : ROW_NUMBER_WIDTH;

    // `activeSheet` and `activeCell` say where to open; after that the user moves around.
    const [place, setPlace] = useState<{ sheet: number; cell: Address } | null>(null);
    const sheetIndex =
      place?.sheet ?? Math.max(0, activeSheet ? sheets.findIndex((sheet) => sheet.name === activeSheet) : 0);
    const sheet = sheets[sheetIndex] ?? sheets[0];
    const rows = useMemo(() => sheet?.rows ?? [], [sheet]);
    const active = place?.cell ?? startCell(rows, activeCell);
    const [picked, setPicked] = useState<Picked>(() =>
      Object.fromEntries(
        (value ?? []).map((item, index) => [index, item.selectedRows?.map(({ row }) => row - 1) ?? []]),
      ),
    );
    const [draft, setDraft] = useState<string | null>(null);
    const draftRef = useRef(draft);
    draftRef.current = draft;
    const [problem, setProblem] = useState('');
    /** The cells the user selected, as the host was told: "Cells B2:D5 · recon.xlsx". Empty when none. */
    const [selection, setSelection] = useState('');
    const pointing = Boolean(allowAsk) && !editable && !disabled;
    const anchorId = `${id}-selection`;
    const select = (text: string) => {
      if (!text && !selection) return;
      setSelection(text);
      ctx.select(text ? { text, anchorId } : null);
    };

    /** The grid's size: blank rows fill it, like a worksheet; an editable sheet keeps free rows to add to. */
    const extent = (sheetRows: readonly string[][]) => ({
      rowCount: Math.min(MAX_ROWS, Math.max(sheetRows.length + (editable ? SPARE_ROWS : 0), visibleRows)),
      columnCount: Math.max(widest(sheetRows), editable ? EDITABLE_MIN_COLUMNS : 1),
    });
    const linkAt = (where: LoadedSheet | undefined, { row, column }: Address) => {
      const target = where?.links?.[`${columnLetter(column)}${row + 1}`];
      return target ? resolveLink(target) : null;
    };
    const gridHeight = gridHeightFor(visibleRows);

    const send = (nextSheets: readonly LoadedSheet[], nextPicked: Picked) =>
      ctx.emit(
        nextSheets.map((item, index) => {
          const itemRows = tidyRows(item.rows);
          const selectedRows = (nextPicked[index] ?? [])
            .filter((row) => itemRows[row])
            .map((row) => ({ row: row + 1, cells: itemRows[row] }));
          return { name: item.name, rows: itemRows, ...(selectedRows.length ? { selectedRows } : {}) };
        }),
        'commit',
      );

    // The grid

    const host = useRef<HTMLDivElement>(null);
    const [grid, setGrid] = useState<Grid | null>(null);
    /** The grid is drawn; until then a loading line covers it. */
    const [shown, setShown] = useState(false);
    const [gridFailed, setGridFailed] = useState(false);
    const measured = useRef<number[][]>([]);

    const widthsFor = (index: number) =>
      fitColumns(
        measured.current[index] ?? [],
        Math.max(0, (host.current?.clientWidth ?? 0) - rowNumberWidth - SCROLLBAR),
      );

    // Read by the grid, which outlives a render: always the latest state and handlers.
    const latest = useRef<
      Pick<GridOptions, 'onActive' | 'onCellClick' | 'onSelect' | 'onKeyDown' | 'onPick' | 'onEdit'> & {
        options: () => GridOptions;
      }
    >(null as never);
    latest.current = {
      onActive: (cell) => {
        setDraft(null);
        setPlace((current) => ({ sheet: current?.sheet ?? sheetIndex, cell }));
      },
      onCellClick: (cell) => {
        const link = linkAt(sheet, cell);
        if (link && !disabled) followLink(link);
      },
      onSelect: (ranges) => {
        if (!pointing) return;
        const cells = describeSelection(ranges);
        // A CSV has no tabs: "Sheet1" is only what the reader calls it.
        const tab = resolveFormat({ format, fileName }) === 'csv' ? undefined : sheet?.name;
        const name = fileName ?? label ?? 'Spreadsheet';
        select(cells && selectionText(cells, { name, tab, heading: headingOf(ranges, rows[0]) }));
      },
      // While the host shows its composer by the cells, Esc closes it and typing on the cells types in it.
      onKeyDown: (event) => {
        const anchor = document.getElementById(anchorId);
        if (!selection || !anchor?.hasChildNodes()) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          select('');
        } else if (event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey && !event.altKey) {
          // The focus moves before the character is typed, so it lands in the composer.
          anchor.querySelector('textarea')?.focus();
        }
      },
      onPick: (index, chosen) => {
        const next = { ...picked, [index]: chosen };
        setPicked(next);
        send(sheets, next);
      },
      onEdit: (index, edited) => {
        const next = sheets.map((item, at) =>
          at === index ? { ...item, rows: tidyRows(edited), totalRows: tidyRows(edited).length } : item,
        );
        setLoad({ status: 'ready', sheets: next });
        setDirty(true);
        setProblem('');
        send(next, picked);
      },
      options: () => {
        const sized = sheets.map((item) => ({ item, ...extent(item.rows) }));
        measured.current = sized.map(({ item, columnCount }) =>
          measureColumns(item.rows, columnCount, sortAndFilter ? SORT_BUTTON : 0),
        );
        return {
          sheets: sized.map(({ item, rowCount, columnCount }, index) => ({
            name: item.name,
            rows: item.rows,
            rowCount,
            columnCount,
            widths: widthsFor(index),
            isLink: (cell) => linkAt(item, cell) !== null,
            picked: picked[index] ?? [],
          })),
          sheetIndex,
          active,
          sizes: { letterRow: LETTER_ROW, pinnedRow: PINNED_ROW, row: ROW, rowNumberWidth: ROW_NUMBER_WIDTH },
          maxRows: MAX_ROWS,
          maxColumns: MAX_COLUMNS,
          editable,
          sortAndFilter,
          pickRows: canSelectRows,
          dark: isDark(),
          onReady: () => setShown(true),
          onActive: (cell) => latest.current.onActive(cell),
          onCellClick: (cell) => latest.current.onCellClick(cell),
          onSelect: (ranges) => latest.current.onSelect(ranges),
          onKeyDown: (event) => latest.current.onKeyDown(event),
          onPick: (index, chosen) => latest.current.onPick(index, chosen),
          onEdit: (index, edited) => latest.current.onEdit(index, edited),
          onTooLarge: () => setProblem(`That goes past this sheet’s ${MAX_ROWS} rows or ${MAX_COLUMNS} columns.`),
        };
      },
    };

    const ready = load.status === 'ready';
    useEffect(() => {
      if (!ready) return;
      let made: Grid | null = null;
      let gone = false;
      setGridFailed(false);
      loadGrid().then(
        ({ createGrid }) => {
          if (gone || !host.current) return;
          made = createGrid(host.current, latest.current.options());
          setGrid(made);
        },
        () => {
          if (!gone) setGridFailed(true);
        },
      );
      return () => {
        gone = true;
        setGrid(null);
        setShown(false);
        latest.current.onSelect([]);
        made?.dispose();
      };
    }, [ready, attempt, src, visibleRows, editable, sortAndFilter, canSelectRows]);

    // Columns keep filling the grid as the panel around it is resized, and colours follow the page's theme.
    const resize = useRef(() => {});
    resize.current = () => sheets.forEach((_, index) => grid?.setWidths(index, widthsFor(index)));
    useEffect(() => {
      if (!grid || !host.current) return;
      let width = host.current.clientWidth;
      const size = new ResizeObserver(() => {
        const next = host.current?.clientWidth ?? width;
        if (next === width) return;
        width = next;
        resize.current();
      });
      size.observe(host.current);
      const theme = new MutationObserver(() => grid.setDark(isDark()));
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      return () => {
        size.disconnect();
        theme.disconnect();
      };
    }, [grid]);

    // The value bar

    const activeValue = cellText(rows, active);

    const commitDraft = useCallback(() => {
      const text = draftRef.current;
      draftRef.current = null; // the blur that follows Enter must not commit again
      setDraft(null);
      return text;
    }, []);

    const saveDraft = () => {
      const text = commitDraft();
      if (text !== null && text !== activeValue) grid?.setCell(active, text);
    };

    const onBarKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing || !editable) return;
      if (event.key === 'Escape' && draft !== null) {
        event.preventDefault();
        commitDraft();
        grid?.focus();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        saveDraft();
        grid?.focus();
      }
    };

    /** Opens a worksheet on its first cell, or on `target` (a link's cell), and brings that cell into view. */
    const openSheet = (index: number, target?: Address) => {
      if (index === sheetIndex && !target) return;
      saveDraft();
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
      setPlace({ sheet: index, cell: next });
      select('');
      grid?.open(index, next);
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

    const link = activeValue ? linkAt(sheet, active) : null;
    const heading = active.row > 0 ? cellText(rows, { row: 0, column: active.column }) : '';
    const pickedHere = (picked[sheetIndex] ?? []).filter((row) => rows[row]).length;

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
    } else if (load.status === 'error' || gridFailed) {
      body = (
        <div
          role="alert"
          style={{ height: gridHeight }}
          className="flex flex-col items-center justify-center gap-1 px-6 text-center"
        >
          <p className="text-p-sm font-medium text-neutral-700 dark:text-foreground">Couldn’t show this spreadsheet</p>
          <p className="text-p-xs text-muted-foreground">
            {load.status === 'error' ? load.message : 'The spreadsheet view didn’t load. Check your connection.'}
          </p>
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
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${sheetIndex}`}
          aria-busy={!shown}
          // React 18 has no `inert` prop but passes the attribute on: a disabled grid takes no clicks or focus.
          {...(disabled ? { inert: '' } : {})}
          style={{ height: gridHeight }}
          className="relative"
        >
          {/* Univer draws on a canvas in here, so this element is not React's to fill. */}
          <div ref={host} data-slot="spreadsheet-grid" className="absolute inset-0 overflow-hidden" />
          {!shown && (
            <div
              role="status"
              data-slot="spreadsheet-loading"
              className="absolute inset-0 flex items-center justify-center bg-background text-p-xs text-muted-foreground"
            >
              Loading spreadsheet…
            </div>
          )}
          {pointing && grid && <SelectionAnchor id={anchorId} grid={grid} selection={selection} />}
        </div>
      );
    }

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
              {ready && `${columnLetter(active.column)}${active.row + 1}`}
              {/* The grid is a canvas, so this is how a screen reader hears the cell the arrow keys reach. */}
              <span className="sr-only">
                {ready && ` ${heading ? `${heading}: ` : ''}${activeValue || 'blank'}`}
                {link && `, link to ${linkLabel(link)}`}
              </span>
            </output>
            <InputBase
              aria-label="Selected cell value"
              value={ready ? (draft ?? activeValue) : ''}
              readOnly={!editable}
              disabled={disabled || !ready}
              spellCheck={false}
              autoComplete="off"
              className="h-full rounded-none border-0 border-s border-border px-3 py-0 text-p-xs text-neutral-700 focus-visible:border-border focus-visible:ring-inset disabled:bg-background disabled:text-neutral-700 disabled:opacity-100 dark:text-foreground"
              onChange={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={onBarKeyDown}
              onBlur={saveDraft}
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
        {canSelectRows && ready && (
          <div className="flex min-h-6 items-center gap-2 text-p-xs text-muted-foreground">
            <span role="status">
              {pickedHere === 0
                ? 'Tick the row numbers to select rows.'
                : `${pickedHere} ${pickedHere === 1 ? 'row' : 'rows'} selected`}
            </span>
            {pickedHere > 0 && (
              <ButtonBase type="button" variant="ghost" size="sm" onClick={() => grid?.clearPicked()}>
                Clear
              </ButtonBase>
            )}
          </div>
        )}
        {limitNotice && (
          <p className="text-p-xs text-muted-foreground">
            Showing {limitNotice}. {sortAndFilter && 'Sorting and filtering cover only these. '}Download the file to see
            everything.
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
