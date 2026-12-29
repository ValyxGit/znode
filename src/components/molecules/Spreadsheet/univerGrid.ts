/**
 * The grid of a Spreadsheet, drawn by Univer (free, Apache-2.0 packages only). Loaded on first use: it is large.
 * React owns everything around it (the value bar, the tabs, the messages); this file is the only one that knows Univer.
 */
import {
  DISABLE_AUTO_FOCUS_KEY,
  IRenderManagerService,
  SheetScrollManagerService,
  UniverSheetsCorePreset,
} from '@univerjs/preset-sheets-core';
import coreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import { UniverSheetsFilterPreset } from '@univerjs/preset-sheets-filter';
import filterEnUS from '@univerjs/preset-sheets-filter/locales/en-US';
import { UniverSheetsSortPreset } from '@univerjs/preset-sheets-sort';
import sortEnUS from '@univerjs/preset-sheets-sort/locales/en-US';
import {
  BooleanNumber,
  CellValueType,
  CommandType,
  HorizontalAlign,
  IContextService,
  LifecycleStages,
  LocaleType,
  RANGE_TYPE,
  VerticalAlign,
  WrapStrategy,
  createUniver,
  defaultTheme,
  mergeLocales,
  type ICellData,
  type IStyleData,
  type IWorkbookData,
} from '@univerjs/presets';
import '@univerjs/preset-sheets-core/lib/index.css';
import '@univerjs/preset-sheets-sort/lib/index.css';
import '@univerjs/preset-sheets-filter/lib/index.css';
import type { SelectedRange } from './selectionText';
import { sortKeys } from './sortKeys';
import { parseClipboard } from './spreadsheetFile';

export type Address = { row: number; column: number };

/** Sizes in pixels, from Figma "Spreadsheet editor". */
export type GridSizes = {
  letterRow: number;
  pinnedRow: number;
  row: number;
  rowNumberWidth: number;
};

export type GridSheet = {
  name: string;
  /** Cell text from A1, every row as long as the widest. */
  rows: readonly (readonly string[])[];
  rowCount: number;
  columnCount: number;
  widths: readonly number[];
  /** Cells drawn as links, by row and column. */
  isLink: (address: Address) => boolean;
  /** Rows picked at first: indexes into `rows`. */
  picked: readonly number[];
};

export type GridOptions = {
  sheets: readonly GridSheet[];
  sheetIndex: number;
  active: Address;
  sizes: GridSizes;
  /** The most rows and columns an edited sheet may have. */
  maxRows: number;
  maxColumns: number;
  editable: boolean;
  /** A sort and filter button on each cell of the pinned first row. */
  sortAndFilter: boolean;
  /** Tick boxes beside the row numbers. */
  pickRows: boolean;
  dark: boolean;
  /** The grid is on screen. */
  onReady: () => void;
  /** The selected cell, as the file numbers its rows, whatever the sort. */
  onActive: (address: Address) => void;
  onCellClick: (address: Address) => void;
  /** What the user has selected, once they let go; empty when it holds no data. Not called for a cell the grid opens on. */
  onSelect: (ranges: SelectedRange[]) => void;
  /** A key pressed on the cells, before the grid acts on it. Prevent its default to keep it from the grid. */
  onKeyDown: (event: KeyboardEvent) => void;
  /** Picked rows that are showing, as indexes into the sheet's `rows`, in the file's order. */
  onPick: (sheetIndex: number, rows: number[]) => void;
  onEdit: (sheetIndex: number, rows: string[][]) => void;
  /** A paste that would pass `maxRows` or `maxColumns`; it is not made. */
  onTooLarge: () => void;
};

export type Grid = {
  /** Opens a sheet on a cell and brings it into view. */
  open: (sheetIndex: number, active: Address) => void;
  setCell: (address: Address, text: string) => void;
  setWidths: (sheetIndex: number, widths: readonly number[]) => void;
  clearPicked: () => void;
  /** Where the selected cells are, in pixels from the grid's corner; null when out of view or under the filter menu. */
  selectionBox: () => { top: number; bottom: number; left: number } | null;
  /** Calls back whenever `selectionBox` may have changed on its own, e.g. by scrolling. Returns the way to stop. */
  onBoxChange: (listener: () => void) => () => void;
  setDark: (dark: boolean) => void;
  focus: () => void;
  dispose: () => void;
};

const BRAND = {
  50: '#faf5ff',
  100: '#f3e8ff',
  200: '#e9d5ff',
  300: '#d8b4fe',
  400: '#c084fc',
  500: '#9e3dfb',
  600: '#9333ea',
  700: '#7e22ce',
  800: '#6b21a8',
  900: '#581c87',
};
const TEXT = '#374151';
const MUTED_TEXT = '#4b5563';
const HEADER_FILL = '#ececf0';
const BORDER = '#e5e7eb';
const PICK_WIDTH = 24;

const SORT = 'sheet.mutation.reorder-range';
const SELECT = 'sheet.operation.set-selections';
const EDIT = 'sheet.mutation.set-range-values';
/** `type` of a SELECT that ends a move; 0 and 1 are a drag starting and moving. */
const MOVE_END = 2;
const OPEN_FILTER_MENU = 'sheet.operation.open-filter-panel';
const CLOSE_FILTER_MENU = 'sheet.operation.close-filter-panel';
const FILTERS = new Set([
  'sheet.mutation.set-filter-criteria',
  'sheet.mutation.remove-filter',
  'sheet.mutation.re-calc-filter',
]);

let grids = 0;

export function createGrid(host: HTMLElement, options: GridOptions): Grid {
  const { sheets, sizes, editable, sortAndFilter, pickRows } = options;
  const unitId = `spreadsheet-${(grids += 1)}`;
  const sheetId = (index: number) => `sheet-${index}`;
  const headerWidth = sizes.rowNumberWidth + (pickRows ? PICK_WIDTH : 0);
  const fontFamily = getComputedStyle(host).fontFamily;

  /** `order[sheet][shown row]` is that row's index in the file. A sort moves the rows; this says which is which. */
  const order = sheets.map((sheet) => Array.from({ length: sheet.rowCount }, (_, row) => row));
  const picked = sheets.map((sheet) => new Set(sheet.picked));
  let current = options.sheetIndex;
  /** Univer makes its canvas a moment after it starts; until then nothing can be drawn or scrolled. */
  let ready = false;

  const container = document.createElement('div');
  container.style.cssText = 'width:100%;height:100%';
  host.append(container);

  // On the window and before Univer adds its own listener there, or Univer would act on the key first.
  const onWindowKeyDown = (event: KeyboardEvent) => {
    if (ready && event.target instanceof Node && container.contains(event.target)) onKeyDown(event);
  };
  const onWindowPaste = (event: ClipboardEvent) => {
    if (ready && event.target instanceof Node && container.contains(event.target)) onPaste(event);
  };
  window.addEventListener('keydown', onWindowKeyDown, true);
  window.addEventListener('paste', onWindowPaste, true);

  /** The user has clicked or pressed a key since the sheet opened: a selection before that is the grid's own. */
  let acted = false;
  const onAct = () => (acted = true);
  for (const type of ['pointerdown', 'keydown'] as const) container.addEventListener(type, onAct, true);

  const { univer, univerAPI } = createUniver({
    locale: LocaleType.EN_US,
    locales: { [LocaleType.EN_US]: mergeLocales(coreEnUS, sortEnUS, filterEnUS) },
    theme: { ...defaultTheme, primary: BRAND },
    darkMode: options.dark,
    presets: [
      UniverSheetsCorePreset({
        container,
        header: false,
        toolbar: false,
        formulaBar: false,
        footer: false,
        contextMenu: false,
        disableAutoFocus: true,
        // Cells hold the file's text; a number kept as text needs no warning.
        disableTextFormatAlert: true,
        disableTextFormatMark: true,
        sheets: {
          enableFillHandle: false,
          disableForceStringAlert: true,
          disableForceStringMark: true,
        },
      }),
      UniverSheetsSortPreset(),
      UniverSheetsFilterPreset(),
    ],
  });
  const base: IStyleData = {
    ff: fontFamily,
    fs: 9, // points: 12px
    cl: { rgb: TEXT },
    vt: VerticalAlign.MIDDLE,
    ht: HorizontalAlign.LEFT,
    tb: WrapStrategy.CLIP,
    pd: { l: 8, r: 8, t: 0, b: 0 },
  };
  // '@' is Excel's text format: what is typed stays as typed ("007", "1/2").
  const cellStyle: IStyleData = { ...base, n: { pattern: '@' } };
  const headingStyle: IStyleData = { ...cellStyle, bg: { rgb: HEADER_FILL } };
  const workbook = univerAPI.createWorkbook(workbookData());

  function workbookData(): Partial<IWorkbookData> {
    const styles: Record<string, IStyleData> = {
      cell: cellStyle,
      heading: headingStyle,
      link: { ...base, cl: { rgb: BRAND[600] }, ul: { s: BooleanNumber.TRUE } },
    };
    const data: IWorkbookData['sheets'] = {};
    sheets.forEach((sheet, index) => {
      const keys = sortAndFilter ? sortKeys(sheet.rows) : null;
      const cellData: Record<number, Record<number, ICellData>> = {};
      for (let row = 0; row < sheet.rowCount; row += 1) {
        const cells: Record<number, ICellData> = {};
        for (let column = 0; column < sheet.columnCount; column += 1) {
          const text = sheet.rows[row]?.[column] ?? '';
          const style = row === 0 ? 'heading' : text && sheet.isLink({ row, column }) ? 'link' : 'cell';
          const key = keys?.[row]?.[column] ?? null;
          if (key === null || style === 'link') {
            // Rows keep one height, so a line break shows as a mark; an editable cell keeps it.
            const shown = editable ? text : text.replace(/\r?\n/g, ' ↵ ');
            cells[column] = { s: style, ...(text ? { v: shown, t: CellValueType.STRING } : {}) };
          } else {
            // A number underneath, to sort and filter by, whose format is the file's own text.
            const literal = `"${text.replace(/"/g, '')}"`;
            styles[`text ${text}`] ??= { ...base, n: { pattern: `${literal};${literal};${literal}` } };
            cells[column] = { s: `text ${text}`, v: key, t: CellValueType.NUMBER };
          }
        }
        cellData[row] = cells;
      }
      data[sheetId(index)] = {
        id: sheetId(index),
        name: sheet.name,
        cellData,
        rowCount: sheet.rowCount,
        columnCount: sheet.columnCount,
        defaultRowHeight: sizes.row,
        rowData: Object.fromEntries(
          Array.from({ length: sheet.rowCount }, (_, row) => [
            row,
            { h: row === 0 ? sizes.pinnedRow : sizes.row, ia: BooleanNumber.FALSE },
          ]),
        ),
        columnData: Object.fromEntries(sheet.widths.map((w, column) => [column, { w }])),
        rowHeader: { width: headerWidth },
        columnHeader: { height: sizes.letterRow },
        gridlinesColor: BORDER,
        freeze: { xSplit: 0, ySplit: 1, startRow: 1, startColumn: -1 },
      };
    });
    return {
      id: unitId,
      name: unitId,
      locale: LocaleType.EN_US,
      sheetOrder: sheets.map((_, index) => sheetId(index)),
      styles,
      sheets: data,
    };
  }

  const worksheet = (index = current) => workbook.getSheetBySheetId(sheetId(index))!;
  const toFile = (row: number, index = current) => order[index][row] ?? row;
  const toShown = (row: number, index = current) => Math.max(0, order[index].indexOf(row));
  const run = (id: string, params: object) => univerAPI.syncExecuteCommand(id, { unitId, ...params });
  const isShowing = (row: number, index = current) => worksheet(index).getSheet().getRowVisible(row);
  /** Rows of data under the heading, as shown now. */
  const dataRows = (index = current) =>
    order[index].flatMap((fileRow, row) =>
      row > 0 && fileRow < sheets[index].rows.length && isShowing(row, index) ? [row] : [],
    );

  // Rows

  let marks: { dispose: () => void } | null = null;
  function drawPicked() {
    if (!pickRows || !ready) return;
    const pickable = dataRows();
    const shown = new Set(pickable);
    const chosen = pickable.filter((row) => picked[current].has(toFile(row)));
    worksheet().customizeRowHeader({
      headerStyle: {
        fontColor: MUTED_TEXT,
        backgroundColor: HEADER_FILL,
        borderColor: BORDER,
        fontFamily,
        fontSize: 12,
      },
      rowsCfg: Object.fromEntries(
        order[current].map((fileRow, row) => {
          const on = picked[current].has(fileRow) && shown.has(row);
          return [
            row,
            {
              text: shown.has(row) ? `${on ? '☑' : '☐'}  ${fileRow + 1}` : `${fileRow + 1}`,
              ...(on ? { fontColor: BRAND[700], backgroundColor: BRAND[100] } : {}),
            },
          ];
        }),
      ),
    });
    marks?.dispose();
    marks = chosen.length
      ? worksheet().highlightRanges(
          chosen.map((row) => worksheet().getRange(row, 0, 1, sheets[current].columnCount)),
          { stroke: BRAND[300], fill: 'rgba(158, 61, 251, 0.08)', strokeWidth: 1 },
        )
      : null;
  }

  function reportPicked() {
    options.onPick(
      current,
      [...picked[current]].sort((a, b) => a - b),
    );
  }

  /** Picks or drops rows, given as shown. */
  function pick(rows: readonly number[], on: boolean) {
    for (const row of rows) {
      if (on) picked[current].add(toFile(row));
      else picked[current].delete(toFile(row));
    }
    drawPicked();
    reportPicked();
  }

  let lastPicked: number | null = null;
  function toggleRow(row: number, extend: boolean) {
    const rows = dataRows();
    if (!rows.includes(row)) return;
    const from = extend && lastPicked !== null ? toShown(lastPicked) : row;
    const on = extend || !picked[current].has(toFile(row));
    pick(
      rows.filter((item) => item >= Math.min(from, row) && item <= Math.max(from, row)),
      on,
    );
    lastPicked = toFile(row);
  }

  function toggleAll() {
    const rows = dataRows();
    pick(rows, !rows.every((row) => picked[current].has(toFile(row))));
  }

  /** The row number under the pointer; -1 for the corner above them, null outside them. */
  function rowNumberAt(event: MouseEvent): number | null {
    const target = canvas();
    if (!target || event.target !== target) return null;
    const box = target.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    if (x > headerWidth) return null;
    if (y < sizes.letterRow) return -1;
    if (y < sizes.letterRow + sizes.pinnedRow) return 0;
    const { sheetViewStartRow, offsetY } = worksheet().getScrollState();
    let rest = y - sizes.letterRow - sizes.pinnedRow + offsetY;
    for (let row = 1 + sheetViewStartRow; row < sheets[current].rowCount; row += 1) {
      if (!isShowing(row)) continue;
      rest -= sizes.row;
      if (rest < 0) return row;
    }
    return null;
  }

  /** Clicks on the row numbers pick rows; Univer never sees them. */
  const onPointerDown = (event: MouseEvent) => {
    const row = event.button === 0 ? rowNumberAt(event) : null;
    if (row === null) return;
    event.stopPropagation();
    event.preventDefault();
    if (event.type !== 'pointerdown') return;
    if (row === -1) toggleAll();
    else toggleRow(row, event.shiftKey);
  };

  if (pickRows) {
    for (const type of ['pointerdown', 'mousedown'] as const) container.addEventListener(type, onPointerDown, true);
  }

  // Keyboard

  const canvas = () => container.querySelector<HTMLElement>('canvas[id^="univer-sheet-main-canvas"]');
  /** Where Univer reads the keys from: a hidden editor. */
  const editor = () => container.querySelector<HTMLElement>('[contenteditable="true"]');
  const focus = () => editor()?.focus({ preventScroll: true });

  const isLinkAt = ({ row, column }: Address) => sheets[current].isLink({ row: toFile(row), column });

  const onKeyDown = (event: KeyboardEvent) => {
    if (workbook.isCellEditing()) return;
    // Only on the cells: the filter panel has a text box of its own in here.
    if (event.target === editor() || event.target === canvas()) options.onKeyDown(event);
    if (event.defaultPrevented) {
      event.stopImmediatePropagation();
    } else if (event.key === 'Tab') {
      // Tab leaves the grid, as it leaves any other control, instead of moving from cell to cell.
      event.stopImmediatePropagation();
    } else if (event.key === 'Enter' && !editable && isLinkAt(shownActive())) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const { row, column } = shownActive();
      options.onCellClick({ row: toFile(row), column });
    } else if (event.key === 'ArrowDown' && event.altKey && sortAndFilter) {
      // Excel's shortcut for the sort and filter button of the selected cell's column.
      event.preventDefault();
      event.stopImmediatePropagation();
      run(OPEN_FILTER_MENU, { subUnitId: sheetId(current), col: shownActive().column });
    } else if (event.key.toLowerCase() === 'x' && (event.metaKey || event.ctrlKey) && editable) {
      // Cut is copy, then clear. Univer's clears only when its own paste follows, and pasting is ours.
      event.preventDefault();
      event.stopImmediatePropagation();
      void univerAPI.executeCommand('univer.command.copy').then(() => run('sheet.command.clear-selection-content', {}));
    } else if (event.key === ' ' && pickRows && !editable && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      event.stopImmediatePropagation();
      toggleRow(shownActive().row, false);
    }
  };

  /** One tab stop for the grid. Univer gives its canvases a positive tabindex, which would come first on the page. */
  function setUpFocus() {
    for (const item of container.querySelectorAll<HTMLElement>('canvas, button')) item.tabIndex = -1;
    // Univer's two message areas share one name, which would also repeat in every grid on the page.
    container.querySelectorAll('section[aria-live]').forEach((area, index) => {
      area.setAttribute('aria-label', `${unitId} messages ${index + 1}`);
    });
    const stop = canvas();
    if (!stop) return;
    stop.tabIndex = 0;
    stop.setAttribute('role', 'application');
    stop.setAttribute('aria-label', 'Cells');
    editor()?.setAttribute('role', 'textbox');
    editor()?.setAttribute('aria-label', 'Cells');
    // While the focus is inside, the canvas is no stop, or Shift+Tab would land on it and be sent back in.
    container.addEventListener('focusin', (event) => {
      stop.tabIndex = -1;
      setAutoFocus(true);
      if (event.target === stop) focus();
    });
    container.addEventListener('focusout', (event) => {
      if (container.contains(event.relatedTarget as Node | null)) return;
      stop.tabIndex = 0;
      setAutoFocus(false);
    });
  }

  /**
   * `disableAutoFocus` keeps Univer from taking the focus when it opens, but it also stops typing from starting an
   * edit, so an editable grid lifts it while the focus is inside.
   */
  function setAutoFocus(on: boolean) {
    if (editable) univer.__getInjector().get(IContextService).setContextValue(DISABLE_AUTO_FOCUS_KEY, !on);
  }

  // Cells

  function shownActive(): Address {
    const cell = worksheet().getSelection()?.getCurrentCell();
    return { row: cell?.actualRow ?? 0, column: cell?.actualColumn ?? 0 };
  }
  const reportActive = () => {
    const { row, column } = shownActive();
    options.onActive({ row: toFile(row), column });
  };

  function reportSelection() {
    const { rows, columnCount } = sheets[current];
    const lastRow = worksheet().getMaxRows() - 1;
    const ranges = (worksheet().getSelection()?.getActiveRangeList() ?? []).flatMap((item): SelectedRange[] => {
      const { startRow, endRow, startColumn, endColumn, rangeType } = item.getRange();
      const all = rangeType === RANGE_TYPE.ALL;
      const wholeRows =
        all || rangeType === RANGE_TYPE.ROW || (columnCount > 1 && startColumn <= 0 && endColumn >= columnCount - 1);
      const wholeColumns = all || rangeType === RANGE_TYPE.COLUMN || (startRow <= 0 && endRow >= lastRow);
      const [from, to] = wholeColumns ? [0, lastRow] : [startRow, endRow];
      const inRange = order[current].slice(from, to + 1).map((fileRow, at) => ({ fileRow, row: from + at }));
      const data = inRange.filter(({ fileRow }) => fileRow < rows.length);
      const showing = data.filter(({ row }) => isShowing(row));
      if (!showing.length) return [];
      return [
        {
          // Rows a filter hides were not selected, so whole columns are then named by the rows that show.
          rows:
            wholeColumns && showing.length === data.length
              ? null
              : showing.map(({ fileRow }) => fileRow).sort((a, b) => a - b),
          columns: wholeRows ? null : [startColumn, endColumn],
        },
      ];
    });
    options.onSelect(ranges);
  }

  let filterMenuOpen = false;
  const boxListeners = new Set<() => void>();

  function selectionBox() {
    if (filterMenuOpen) return null;
    const range = worksheet().getSelection()?.getActiveRange();
    const view = canvas()?.getBoundingClientRect();
    if (!range || !view) return null;
    const { startRow, endRow, startColumn, endColumn } = range.getRange();
    const { sheetViewStartRow, sheetViewStartColumn, offsetX, offsetY } = worksheet().getScrollState();
    const cell = (row: number, column: number) => worksheet().getRange(row, column).getCellRect();
    const lastRow = worksheet().getMaxRows() - 1;
    // The letters, the row numbers and the first row stay in place; the rest moves under them.
    const pinnedEnd = sizes.letterRow + sizes.pinnedRow;
    const firstShown = cell(Math.min(lastRow, 1 + sheetViewStartRow), sheetViewStartColumn);
    const down = (y: number) => pinnedEnd + y - firstShown.top - offsetY;
    const top = startRow > 0 ? down(cell(startRow, 0).top) : sizes.letterRow;
    const bottom = endRow > 0 ? down(cell(Math.min(endRow, lastRow), 0).bottom) : pinnedEnd;
    const across = (x: number) => headerWidth + x - firstShown.left - offsetX;
    const lastColumn = sheets[current].columnCount - 1;
    const left = across(cell(0, Math.max(0, startColumn)).left);
    const right = across(cell(0, endColumn >= 0 ? Math.min(endColumn, lastColumn) : lastColumn).right);
    if ((endRow > 0 && bottom <= pinnedEnd) || top >= view.height) return null;
    if (right <= headerWidth || left >= view.width) return null;
    return { top: Math.max(sizes.letterRow, top), bottom: Math.min(view.height, bottom), left };
  }

  function readRows(index: number): string[][] {
    const sheet = worksheet(index).getSheet();
    const [rowCount, columnCount] = [sheet.getRowCount(), sheet.getColumnCount()];
    return Array.from({ length: rowCount }, (_, row) =>
      Array.from({ length: columnCount }, (_, column) => {
        const cell = sheet.getCellRaw(row, column);
        return String(cell?.v ?? cell?.p?.body?.dataStream.replace(/\r\n$/, '').replace(/\r/g, '\n') ?? '');
      }),
    );
  }

  /** Pastes text only: Univer's own paste brings the fonts, colours and numbers of where it was copied from. */
  function onPaste(event: ClipboardEvent) {
    if (workbook.isCellEditing()) return; // into the text being typed
    event.preventDefault();
    event.stopImmediatePropagation();
    const text = event.clipboardData?.getData('text/plain');
    if (!editable || !text) return;

    const block = parseClipboard(text);
    const width = block.reduce((max, line) => Math.max(max, line.length), 0);
    const sheet = worksheet();
    const row = sheet.getActiveRange()?.getRow() ?? 0;
    const column = sheet.getActiveRange()?.getColumn() ?? 0;
    if (row + block.length > options.maxRows || column + width > options.maxColumns) {
      options.onTooLarge();
      return;
    }
    if (row + block.length > sheet.getMaxRows()) sheet.setRowCount(row + block.length);
    if (column + width > sheet.getMaxColumns()) sheet.setColumnCount(column + width);
    const range = sheet.getRange(row, column, block.length, width);
    range.setValues(
      block.map((line, index) =>
        Array.from({ length: width }, (_, at) => ({
          v: line[at] ?? '',
          t: CellValueType.STRING,
          s: row + index === 0 ? headingStyle : cellStyle,
        })),
      ),
    );
    range.activate();
  }

  let editPending = false;
  const listeners = [
    univerAPI.addEvent(univerAPI.Event.CommandExecuted, ({ id, params }) => {
      if (id === SELECT) {
        reportActive();
        const { type = MOVE_END } = params as { type?: number };
        if (ready && acted && type >= MOVE_END) reportSelection();
        return;
      }
      if (id === SORT) {
        const { subUnitId, order: moved } = params as { subUnitId: string; order: Record<string, number> };
        const index = sheets.findIndex((_, item) => sheetId(item) === subUnitId);
        const before = [...order[index]];
        for (const [row, from] of Object.entries(moved)) order[index][Number(row)] = before[from];
        drawPicked();
        reportActive();
        // The highlight stays where it is while the records under it change.
        options.onSelect([]);
      } else if (id === OPEN_FILTER_MENU || id === CLOSE_FILTER_MENU) {
        filterMenuOpen = id === OPEN_FILTER_MENU;
        for (const listener of boxListeners) listener();
      } else if (FILTERS.has(id) && ready) {
        options.onSelect([]);
        // Rows the filter hides are dropped from the picked ones: what is sent is what can be seen.
        queueMicrotask(() => {
          const showing = new Set(dataRows().map((row) => toFile(row)));
          const hidden = [...picked[current]].filter((row) => !showing.has(row));
          for (const row of hidden) picked[current].delete(row);
          drawPicked();
          if (hidden.length) reportPicked();
        });
      } else if (id === EDIT && ready && editable && !editPending) {
        // One paste or edit can be several changes: send them once.
        editPending = true;
        const index = current;
        queueMicrotask(() => {
          editPending = false;
          options.onEdit(index, readRows(index));
          reportActive();
        });
      }
    }),
    univerAPI.addEvent(univerAPI.Event.CellClicked, ({ row, column }) =>
      options.onCellClick({ row: toFile(row), column }),
    ),
  ];
  if (!editable) {
    listeners.push(
      univerAPI.addEvent(univerAPI.Event.BeforeSheetEditStart, (event) => {
        event.cancel = true;
      }),
      // Only what reading needs: anything else that would change the sheet is stopped before it starts.
      univerAPI.addEvent(univerAPI.Event.BeforeCommandExecute, (event) => {
        if (event.type !== CommandType.COMMAND) return;
        const changes = event.id.startsWith('sheet.') ? !READING.test(event.id) : CLIPBOARD_CHANGES.has(event.id);
        if (changes) event.cancel = true;
      }),
    );
  }

  function open(index: number, active: Address) {
    current = index;
    lastPicked = null;
    acted = false;
    workbook.setActiveSheet(sheetId(index));
    const row = toShown(active.row);
    worksheet().getRange(row, active.column).activate();
    if (ready && row > 0) worksheet().scrollToCell(row, active.column);
    drawPicked();
  }

  sheets.forEach((sheet, index) => {
    if (sortAndFilter && sheet.rows.length > 1) {
      worksheet(index).getRange(0, 0, sheet.rows.length, sheet.columnCount).createFilter();
    }
  });
  open(options.sheetIndex, options.active);
  listeners.push(
    univerAPI.addEvent(univerAPI.Event.LifeCycleChanged, ({ stage }) => {
      if (stage !== LifecycleStages.Rendered) return;
      ready = true;
      setUpFocus();
      const headerStyle = {
        fontColor: MUTED_TEXT,
        backgroundColor: HEADER_FILL,
        borderColor: BORDER,
        fontFamily,
        fontSize: 12,
      };
      workbook.customizeColumnHeader({ headerStyle });
      workbook.customizeRowHeader({ headerStyle });
      open(options.sheetIndex, options.active);
      options.onReady();
    }),
  );

  return {
    open,
    setCell: ({ row, column }, text) => {
      worksheet().getRange(toShown(row), column).setValue({ v: text, t: CellValueType.STRING });
    },
    setWidths: (index, widths) => {
      run('sheet.mutation.set-worksheet-col-width', {
        subUnitId: sheetId(index),
        ranges: [{ startRow: 0, endRow: sheets[index].rowCount - 1, startColumn: 0, endColumn: widths.length - 1 }],
        colWidth: Object.fromEntries(widths.map((width, column) => [column, width])),
      });
    },
    clearPicked: () => {
      picked[current].clear();
      drawPicked();
      reportPicked();
    },
    selectionBox,
    onBoxChange: (listener) => {
      boxListeners.add(listener);
      // Not `Event.Scroll`: Univer starts sending that some seconds after the grid is drawn.
      const render = univer.__getInjector().get(IRenderManagerService).getRenderUnitById(unitId);
      const scrolling = render?.with(SheetScrollManagerService).validViewportScrollInfo$.subscribe(listener);
      return () => {
        boxListeners.delete(listener);
        scrolling?.unsubscribe();
      };
    },
    setDark: (dark) => univerAPI.toggleDarkMode(dark),
    focus,
    dispose: () => {
      window.removeEventListener('keydown', onWindowKeyDown, true);
      window.removeEventListener('paste', onWindowPaste, true);
      for (const listener of listeners) listener.dispose();
      marks?.dispose();
      // After React finishes: Univer has a React root of its own, which can't unmount during ours.
      setTimeout(() => {
        univer.dispose();
        container.remove();
      });
    },
  };
}

/** Commands a read-only grid runs: sort, filter, select, scroll, copy and column widths. */
const READING =
  /^sheet\.command\.(sort-range.*|reorder-range|(set|clear)-filter-criteria|set-filter-range|re-calc-filter|scroll-.*|set-scroll-relative|select-all|expand-selection|move-selection(-enter-tab)?|copy|delta-column-width|set-worksheet-col-width|set-col-auto-width)$/;
const CLIPBOARD_CHANGES = new Set(['univer.command.cut', 'univer.command.paste']);
