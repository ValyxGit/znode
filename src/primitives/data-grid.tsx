"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  Drag02Icon,
  LayoutThreeColumnIcon,
  PinIcon,
  PinOffIcon,
  ViewOffIcon,
} from "@hugeicons-pro/core-stroke-standard";
import React, { useState, useEffect, useCallback, useRef, Fragment } from "react";
import { Button } from "./button";
import { LISTING_REFRESH_EVENT } from "@/lib/listingRefresh";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getExpandedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnOrderState,
  type VisibilityState,
  type RowSelectionState,
  type ExpandedState,
  type ColumnPinningState,
  type ColumnSizingState,
  type Row,
  type Column,
  type Table as ReactTable,
  type Header,
  type OnChangeFn,
} from "@tanstack/react-table";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { cn } from "./utils";
import { useDataRefreshMotion } from "@/hooks/useDataRefreshMotion";

// ─── Public Types ──────────────────────────────────────────────────────────────

export type { ColumnDef, Row, VisibilityState };

export interface DataGridProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];

  // Loading
  /** First load only: no usable rows yet. */
  loading?: boolean;
  /** Retain the current data while fetching. Commit new data and false together.
   * Keep the same array when results are unchanged; supply stable getRowId values.
   * Omit for synchronous tables. Request ordering remains the caller's responsibility. */
  refreshing?: boolean;
  /** Connect a page's Refresh action to this grid's current rows. */
  refreshScope?: string;
  /** Failed refresh: retain rows, expose recovery in the caller, skip the reveal. */
  refreshError?: string;
  skeletonRows?: number;

  // Row features
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  /**
   * When false, hides the built-in checkbox column while keeping selection
   * logic active. Useful when you need a custom first column that combines
   * selection with other content. Default: true.
   */
  enableSelectionColumn?: boolean;
  enableExpanded?: boolean;
  enableRowDrag?: boolean;
  renderExpanded?: (row: Row<TData>) => React.ReactNode;
  renderSubTable?: (row: Row<TData>) => React.ReactNode;
  onRowClick?: (row: TData) => void;
  onRowSelectionChange?: (selectedRows: TData[]) => void;
  /** Emits the complete TanStack selection map as IDs, including IDs retained
   * across client-side pagination pages. */
  onSelectedRowIdsChange?: (selectedIds: string[]) => void;
  selectionHeaderLabel?: string;
  /**
   * Optional controlled row selection. Pass a `Set<string>` of selected row IDs
   * to drive selection from outside (e.g. so a "Cancel" button on a BulkActionBar
   * can clear the checkboxes). When omitted, selection is uncontrolled.
   */
  selectedRowIds?: Set<string>;
  onRowOrderChange?: (newData: TData[]) => void;
  getRowId?: (row: TData, index: number) => string;
  /** When provided, enables hierarchical sub-rows (TanStack tree). */
  getSubRows?: (row: TData, index: number) => TData[] | undefined;
  /** Restricts the expand affordance to rows with a rendered sub-table. */
  getRowCanExpand?: (row: TData) => boolean;
  /** Initial expanded state by row id (only used when getSubRows is set). */
  initialExpanded?: Record<string, boolean> | true;

  // Column features
  enableSorting?: boolean;
  enableColumnResizing?: boolean;
  enableColumnPinning?: boolean;
  enableColumnOrdering?: boolean;
  enableColumnControls?: boolean;

  // Controlled column visibility (optional — uncontrolled by default)
  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (visibility: VisibilityState) => void;

  // Sorting
  initialSorting?: SortingState;

  // Column pinning
  initialColumnPinning?: ColumnPinningState;

  // Pagination
  enablePagination?: boolean;
  defaultPageSize?: number;
  pageSizeOptions?: number[];

  // Expose table instance to parent (for external column controls)
  tableRef?: React.MutableRefObject<ReactTable<TData> | null>;

  // Layout
  stickyHeader?: boolean;
  maxHeight?: string | number;
  /** When true, the grid sizes to its content (no internal scroll). Use for small inline tables. */
  autoHeight?: boolean;
  className?: string;

  /**
   * Render a pinned summary row immediately after `<thead>`.
   * Receives the visible column count for `colSpan`. Return a `<tr>`.
   */
  renderPinnedTop?: (colSpan: number) => React.ReactNode;
  /**
   * Render a pinned summary row as a `<tfoot>` at the bottom of the table.
   * Receives the visible column count for `colSpan`. Return a `<tr>`.
   */
  renderPinnedBottom?: (colSpan: number) => React.ReactNode;
  /**
   * Custom className for individual rows. Merged via `cn` so conflicting
   * Tailwind classes (e.g. hover:bg-*) are resolved by tailwind-merge.
   */
  getRowClassName?: (row: Row<TData>) => string | undefined;
  /**
   * Escape hatch: render a row as a single full-width cell instead of the
   * normal per-column cells. Return non-null to replace the row's `<td>`s
   * with one `colSpan`-ed `<td>` containing the returned node. Useful for
   * group/section headers that should ignore column boundaries.
   */
  renderFullSpanRow?: (row: Row<TData>) => React.ReactNode | null | undefined;
  /**
   * When true, any row produced by `renderFullSpanRow` sticks below the
   * column header during vertical scroll. Useful for section / group
   * headers — only the current section's header is visible at the top,
   * and the next one stacks over it as it scrolls in.
   */
  stickyFullSpanRows?: boolean;
}

// ─── Figma checkbox style ─────────────────────────────────────────────────────

export const CHECKBOX_CLS =
  "appearance-none w-4 h-4 rounded border border-neutral-300 bg-white " +
  "checked:bg-brand-500 checked:border-brand-500 " +
  "relative checked:after:content-['✓'] checked:after:text-white " +
  "checked:after:text-[12px] checked:after:absolute " +
  "checked:after:top-[-1px] checked:after:left-[2px] cursor-pointer shrink-0";

// ─── Sort Icon ─────────────────────────────────────────────────────────────────

function SortIcon<TData>({ column }: { column: Column<TData, unknown> }) {
  const sorted = column.getIsSorted();
  if (sorted === "asc")
    return (
      <HugeiconsIcon icon={ArrowUp01Icon} className="w-3 h-3 text-neutral-700 flex-shrink-0" />
    );
  if (sorted === "desc")
    return (
      <HugeiconsIcon icon={ArrowDown01Icon} className="w-3 h-3 text-neutral-700 flex-shrink-0" />
    );
  return (
    <HugeiconsIcon
      icon={ArrowUpDownIcon}
      className="w-3 h-3 text-neutral-300 flex-shrink-0 opacity-0 group-hover/header:opacity-100 transition-opacity"
    />
  );
}

// ─── Column Controls Panel (exported for external use) ────────────────────────

interface ColumnControlsProps<TData> {
  table: ReactTable<TData>;
}

export function DataGridColumnControls<TData>({ table }: ColumnControlsProps<TData>) {
  const cols = table.getAllLeafColumns().filter((c) => c.getCanHide());
  // A toolbar can live outside the grid's render tree. Keep its open-menu
  // snapshot current without relying on the grid to rerender this sibling.
  const [controlVisibility, setControlVisibility] = useState<VisibilityState>(
    () => table.getState().columnVisibility,
  );
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const handleDrop = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) {
      setDragIdx(null);
      setDragOverIdx(null);
      return;
    }
    const allIds = table.getAllLeafColumns().map((c) => c.id);
    const hidableIds = cols.map((c) => c.id);
    const newHidable = [...hidableIds];
    const [moved] = newHidable.splice(dragIdx, 1);
    newHidable.splice(targetIdx, 0, moved);
    let hi = 0;
    table.setColumnOrder(allIds.map((id) => (hidableIds.includes(id) ? newHidable[hi++] : id)));
    setDragIdx(null);
    setDragOverIdx(null);
  };

  return (
    <Popover
      onOpenChange={(open) => {
        if (open) setControlVisibility(table.getState().columnVisibility);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="secondary"
          size="icon"
          className="size-9 rounded-card shadow-control"
          aria-label="Table settings"
          title="Table settings"
        >
          <HugeiconsIcon icon={LayoutThreeColumnIcon} size={16} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-52 p-3">
        <p className="text-p-sm font-semibold uppercase tracking-wide text-neutral-400 mb-2">
          Toggle columns
        </p>
        <div data-slot="dropdown-options" className="flex flex-col gap-0.5 overflow-y-auto">
          {cols.map((col, idx) => (
            <div
              key={col.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverIdx(idx);
              }}
              onDrop={() => handleDrop(idx)}
              onDragEnd={() => {
                setDragIdx(null);
                setDragOverIdx(null);
              }}
              className={cn(
                "flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-neutral-50",
                dragIdx === idx && "opacity-40",
                dragOverIdx === idx && dragIdx !== idx && "bg-brand-50",
              )}
            >
              <HugeiconsIcon
                icon={Drag02Icon}
                className="w-3.5 h-3.5 text-neutral-400 shrink-0 cursor-grab active:cursor-grabbing"
              />
              <label className="flex items-center gap-2 flex-1 cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  className={CHECKBOX_CLS}
                  checked={controlVisibility[col.id] !== false}
                  onChange={(event) => {
                    const next = {
                      ...table.getState().columnVisibility,
                      [col.id]: event.target.checked,
                    };
                    setControlVisibility(next);
                    table.setColumnVisibility(next);
                  }}
                />
                <span className="text-p-sm text-neutral-700 truncate">
                  {typeof col.columnDef.header === "string" ? col.columnDef.header : col.id}
                </span>
              </label>
            </div>
          ))}
        </div>
        <div className="border-t border-neutral-200 mt-2 pt-2">
          <button
            className="w-full text-p-sm text-neutral-500 hover:text-neutral-700 py-0.5 text-left transition-colors"
            onClick={() => {
              setControlVisibility({});
              table.setColumnVisibility({});
            }}
          >
            Show all columns
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ─── Header Cell ───────────────────────────────────────────────────────────────

interface HeaderCellProps<TData> {
  header: Header<TData, unknown>;
  table: ReactTable<TData>;
  enableColumnOrdering: boolean;
  enableColumnResizing: boolean;
  enableColumnPinning: boolean;
  draggingColId: string | null;
  dragOverColId: string | null;
  onDragStart: (colId: string) => void;
  onDragOver: (e: React.DragEvent, colId: string) => void;
  onDrop: (colId: string) => void;
  onDragEnd: () => void;
}

const SYSTEM_COL_IDS = new Set(["__select__", "__expand__", "__drag__", "__actions__"]);

function HeaderCell<TData>({
  header,
  enableColumnOrdering,
  enableColumnResizing,
  enableColumnPinning,
  draggingColId,
  dragOverColId,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: HeaderCellProps<TData>) {
  const column = header.column;
  const isPinned = column.getIsPinned();
  const isSystem = SYSTEM_COL_IDS.has(column.id);
  const canDrag = enableColumnOrdering && !isSystem;
  const isDragging = draggingColId === column.id;
  const isDragOver = dragOverColId === column.id && draggingColId !== column.id;

  const pinnedStyle: React.CSSProperties = {
    position: "sticky",
    top: 0,
    left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
    right: isPinned === "right" ? `${column.getAfter("right")}px` : undefined,
    zIndex: isPinned ? 30 : 20,
    ...(isPinned && { willChange: "transform" }),
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <th
          data-pinned={isPinned || undefined}
          style={{ width: header.getSize(), ...pinnedStyle }}
          className={cn(
            "group/header relative h-10 px-3 text-left whitespace-nowrap select-none",
            "bg-neutral-50 text-p-sm font-medium text-neutral-500 border-b border-neutral-200",
            isPinned && "after:absolute after:top-0 after:bottom-0 after:w-px after:bg-neutral-200",
            isPinned === "left" && "after:right-0",
            isPinned === "right" && "after:left-0",
            isDragging && "opacity-40",
            isDragOver && "bg-brand-50",
            canDrag && "cursor-grab active:cursor-grabbing",
          )}
          draggable={canDrag}
          onDragStart={(e) => {
            if (!canDrag) return;
            if (column.getIsResizing()) {
              e.preventDefault();
              return;
            }
            e.dataTransfer.effectAllowed = "move";
            onDragStart(column.id);
          }}
          onDragOver={(e) => canDrag && onDragOver(e, column.id)}
          onDrop={() => canDrag && onDrop(column.id)}
          onDragEnd={onDragEnd}
        >
          {(() => {
            // Column meta can specify align: 'left' | 'center' | 'right'
            // for header (and matching cell) horizontal alignment.
            const meta = column.columnDef.meta as
              { align?: "left" | "center" | "right" } | undefined;
            const align = meta?.align ?? (isSystem ? "center" : "left");
            const justify =
              align === "right"
                ? "justify-end"
                : align === "center"
                  ? "justify-center"
                  : "justify-start";
            const textAlign =
              align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
            return (
              <div className={cn("flex items-center gap-1 min-w-0 w-full", justify)}>
                {header.isPlaceholder ? null : (
                  <div
                    className={cn(
                      "flex items-center gap-1 min-w-0",
                      align === "left" ? "flex-1" : justify,
                      column.getCanSort() && "cursor-pointer",
                    )}
                    onClick={column.getCanSort() ? column.getToggleSortingHandler() : undefined}
                  >
                    <span className={cn("truncate", textAlign)}>
                      {flexRender(column.columnDef.header, header.getContext())}
                    </span>
                    {column.getCanSort() && <SortIcon column={column} />}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Resize handle */}
          {enableColumnResizing && column.getCanResize() && (
            <div
              onMouseDown={(e) => {
                e.stopPropagation();
                header.getResizeHandler()(e);
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
                header.getResizeHandler()(e);
              }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize select-none touch-none z-10",
                "hover:bg-brand-500/40 transition-colors",
                column.getIsResizing() && "bg-brand-500",
              )}
            />
          )}
        </th>
      </ContextMenuTrigger>

      {/* Right-click context menu */}
      <ContextMenuContent className="w-44">
        {column.getCanSort() && (
          <>
            <ContextMenuItem onClick={() => column.toggleSorting(false)}>
              <HugeiconsIcon icon={ArrowUp01Icon} className="w-3.5 h-3.5" />
              Sort ascending
            </ContextMenuItem>
            <ContextMenuItem onClick={() => column.toggleSorting(true)}>
              <HugeiconsIcon icon={ArrowDown01Icon} className="w-3.5 h-3.5" />
              Sort descending
            </ContextMenuItem>
            {(enableColumnPinning || column.getCanHide()) && <ContextMenuSeparator />}
          </>
        )}

        {enableColumnPinning && column.getCanPin() && (
          <>
            {isPinned !== "left" && (
              <ContextMenuItem onClick={() => column.pin("left")}>
                <HugeiconsIcon icon={PinIcon} className="w-3.5 h-3.5" />
                PinIcon left
              </ContextMenuItem>
            )}
            {isPinned !== "right" && (
              <ContextMenuItem onClick={() => column.pin("right")}>
                <HugeiconsIcon icon={PinIcon} className="w-3.5 h-3.5 rotate-90" />
                PinIcon right
              </ContextMenuItem>
            )}
            {isPinned && (
              <ContextMenuItem onClick={() => column.pin(false)}>
                <HugeiconsIcon icon={PinOffIcon} className="w-3.5 h-3.5" />
                Unpin
              </ContextMenuItem>
            )}
            {column.getCanHide() && <ContextMenuSeparator />}
          </>
        )}

        {column.getCanHide() && (
          <ContextMenuItem onClick={() => column.toggleVisibility(false)}>
            <HugeiconsIcon icon={ViewOffIcon} className="w-3.5 h-3.5" />
            Hide column
          </ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}

// ─── Skeleton Rows ─────────────────────────────────────────────────────────────

const SKELETON_WIDTHS = ["w-3/4", "w-1/2", "w-2/3", "w-5/6", "w-2/5"];

function SkeletonRows({ colCount, rowCount }: { colCount: number; rowCount: number }) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, ri) => (
        <tr key={ri}>
          {Array.from({ length: colCount }).map((_, ci) => (
            <td key={ci} className="px-3 py-3 border-b border-neutral-200">
              <div
                className={cn(
                  "h-3.5 rounded bg-neutral-200 animate-pulse motion-reduce:animate-none",
                  SKELETON_WIDTHS[(ci + ri) % SKELETON_WIDTHS.length],
                )}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// ─── Main DataGrid ─────────────────────────────────────────────────────────────

export function DataGrid<TData>({
  data,
  columns,
  loading = false,
  refreshing,
  refreshScope,
  refreshError,
  skeletonRows = 8,
  enableRowSelection = false,
  enableSelectionColumn = true,
  enableExpanded = false,
  enableRowDrag = false,
  renderExpanded,
  renderSubTable,
  onRowClick,
  onRowSelectionChange,
  onSelectedRowIdsChange,
  selectionHeaderLabel = "Select rows on this page",
  selectedRowIds,
  onRowOrderChange,
  getRowId,
  getSubRows,
  getRowCanExpand,
  initialExpanded,
  enableSorting = true,
  enableColumnResizing = true,
  enableColumnPinning = true,
  enableColumnOrdering = true,
  enableColumnControls = true,
  columnVisibility: externalVisibility,
  onColumnVisibilityChange: externalOnVisibilityChange,
  initialSorting,
  initialColumnPinning,
  enablePagination = false,
  defaultPageSize = 100,
  pageSizeOptions = [25, 50, 100],
  tableRef,
  stickyHeader = true,
  maxHeight,
  autoHeight = false,
  className,
  renderPinnedTop,
  renderPinnedBottom,
  getRowClassName,
  renderFullSpanRow,
  stickyFullSpanRows = false,
}: DataGridProps<TData>) {
  // ── State ─────────────────────────────────────────────────────────────────
  const [sorting, setSorting] = useState<SortingState>(initialSorting ?? []);
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([]);
  const [internalVisibility, setInternalVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>(() => {
    if (selectedRowIds === undefined) return {};
    return Object.fromEntries(Array.from(selectedRowIds, (id) => [id, true]));
  });

  // Pagination state
  const [refreshed, setRefreshed] = useState({ source: data, rows: data });
  useEffect(() => {
    if (!refreshScope) return;
    const refresh = (event: Event) => {
      if ((event as CustomEvent<string>).detail === refreshScope) {
        setRefreshed({ source: data, rows: [...data] });
      }
    };
    window.addEventListener(LISTING_REFRESH_EVENT, refresh);
    return () => window.removeEventListener(LISTING_REFRESH_EVENT, refresh);
  }, [refreshScope, data]);
  const currentData = refreshed.source === data ? refreshed.rows : data;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const totalCount = data.length;
  const totalPages = enablePagination ? Math.max(1, Math.ceil(totalCount / pageSize)) : 1;
  const safePage = Math.min(Math.max(1, page), totalPages);
  const [expanded, setExpanded] = useState<ExpandedState>(
    () => (initialExpanded ?? {}) as ExpandedState,
  );
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>(() => {
    // Skip auto-pinning when column pinning is disabled
    if (!enableColumnPinning) return { left: [], right: [] };
    const baseLeft: string[] = enableRowSelection && enableSelectionColumn ? ["__select__"] : [];
    const hasActions = columns.some((c) => c.id === "__actions__");
    const baseRight: string[] = hasActions ? ["__actions__"] : [];
    const extraLeft = initialColumnPinning?.left ?? [];
    const extraRight = initialColumnPinning?.right ?? [];
    // Merge while preserving order and deduplicating
    const left = Array.from(new Set([...baseLeft, ...extraLeft]));
    const right = Array.from(new Set([...extraRight, ...baseRight]));
    return { left, right };
  });
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});

  // Controlled vs uncontrolled visibility
  const isControlled = externalVisibility !== undefined;
  const visibility = isControlled ? externalVisibility : internalVisibility;
  const handleVisibilityChange: OnChangeFn<VisibilityState> = (updater) => {
    const next = typeof updater === "function" ? updater(visibility) : updater;
    if (isControlled) externalOnVisibilityChange?.(next);
    else setInternalVisibility(next);
  };

  // Scrollbar visibility — manipulate DOM directly to avoid re-renders on scroll
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.classList.add("is-scrolling");
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => el.classList.remove("is-scrolling"), 800);
  }, []);

  // Column drag state
  const [draggingColId, setDraggingColId] = useState<string | null>(null);
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);

  // Row drag state
  const [draggingRowIdx, setDraggingRowIdx] = useState<number | null>(null);
  const [dragOverRowIdx, setDragOverRowIdx] = useState<number | null>(null);
  // Derive rows in the same commit as the request state, so the reveal never
  // animates yesterday's rows for one frame. Drag order is local to this source.
  const sourceData = React.useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return enablePagination ? currentData.slice(start, start + pageSize) : currentData;
  }, [currentData, safePage, pageSize, enablePagination]);
  const [reordered, setReordered] = useState({ source: sourceData, rows: sourceData });
  const localData = reordered.source === sourceData ? reordered.rows : sourceData;
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  useDataRefreshMotion(bodyRef, Boolean(refreshing), data, refreshError);

  // Filtering still resets pagination; a refresh keeps the current valid page.
  const wasRefreshing = useRef(false);
  useEffect(() => {
    if (!refreshing) {
      if (wasRefreshing.current) setPage((current) => Math.min(current, totalPages));
      else setPage(1);
    }
    wasRefreshing.current = Boolean(refreshing);
  }, [data.length, refreshing, totalPages]);

  // ── Built-in columns (drag/select/expand) ────────────────────────────────
  const builtColumns = React.useMemo<ColumnDef<TData, unknown>[]>(() => {
    const extra: ColumnDef<TData, unknown>[] = [];

    if (enableRowDrag) {
      extra.push({
        id: "__drag__",
        size: 36,
        minSize: 36,
        maxSize: 36,
        enableResizing: false,
        enableSorting: false,
        enableHiding: false,
        header: () => null,
        cell: () => (
          <div className="flex items-center justify-center cursor-grab active:cursor-grabbing opacity-40 hover:opacity-80">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="5" cy="3.5" r="1" fill="#9ca3af" />
              <circle cx="9" cy="3.5" r="1" fill="#9ca3af" />
              <circle cx="5" cy="7" r="1" fill="#9ca3af" />
              <circle cx="9" cy="7" r="1" fill="#9ca3af" />
              <circle cx="5" cy="10.5" r="1" fill="#9ca3af" />
              <circle cx="9" cy="10.5" r="1" fill="#9ca3af" />
            </svg>
          </div>
        ),
      });
    }

    if (enableRowSelection && enableSelectionColumn) {
      extra.push({
        id: "__select__",
        size: 44,
        minSize: 44,
        maxSize: 44,
        enableResizing: false,
        enableSorting: false,
        enableHiding: false,
        // Wrapping the input in a <label> with `absolute inset-0` makes the
        // entire cell area (including padding) the click target — native
        // label→input semantics toggle the checkbox for free, and screen
        // readers already understand the association. Click propagation is
        // stopped on the label so onRowClick does not also fire.
        // `cellClassName: "relative"` puts the td into a positioning context;
        // the th already carries `relative`.
        meta: { cellClassName: "relative" },
        header: ({ table }) => (
          <label
            className="absolute inset-0 flex items-center justify-center cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              aria-label={selectionHeaderLabel}
              className={CHECKBOX_CLS}
              checked={table.getIsAllRowsSelected()}
              ref={(el) => {
                if (el) el.indeterminate = table.getIsSomeRowsSelected();
              }}
              onChange={table.getToggleAllRowsSelectedHandler()}
            />
          </label>
        ),
        cell: ({ row }) => {
          if (!row.getCanSelect()) return null;
          return (
            <label
              className="absolute inset-0 flex items-center justify-center cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="checkbox"
                aria-label={`Select row ${row.id}`}
                className={CHECKBOX_CLS}
                checked={row.getIsSelected()}
                onChange={row.getToggleSelectedHandler()}
              />
            </label>
          );
        },
      });
    }

    if (enableExpanded && (renderExpanded || renderSubTable || getSubRows)) {
      extra.push({
        id: "__expand__",
        size: 36,
        minSize: 36,
        maxSize: 36,
        enableResizing: false,
        enableSorting: false,
        enableHiding: false,
        header: () => null,
        cell: ({ row }) => {
          if (!row.getCanExpand()) return null;
          // Indent based on depth to convey hierarchy when using sub-rows
          const indent = row.depth > 0 ? row.depth * 16 : 0;
          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                row.toggleExpanded();
              }}
              style={{ marginLeft: indent }}
              className="flex items-center justify-center w-5 h-5 rounded hover:bg-neutral-100 transition-colors"
            >
              {row.getIsExpanded() ? (
                <HugeiconsIcon icon={ArrowDown01Icon} className="w-3.5 h-3.5 text-neutral-500" />
              ) : (
                <HugeiconsIcon icon={ArrowRight01Icon} className="w-3.5 h-3.5 text-neutral-400" />
              )}
            </button>
          );
        },
      });
    }

    return [...extra, ...columns];
  }, [
    columns,
    enableRowSelection,
    enableSelectionColumn,
    enableExpanded,
    enableRowDrag,
    renderExpanded,
    renderSubTable,
    getSubRows,
    getRowCanExpand,
    selectionHeaderLabel,
  ]);

  const table = useReactTable({
    data: localData,
    columns: builtColumns,
    state: {
      sorting,
      columnOrder,
      columnVisibility: visibility,
      rowSelection,
      expanded,
      columnPinning,
      columnSizing,
    },
    columnResizeMode: "onChange",
    enableRowSelection,
    enableSorting,
    enableColumnResizing,
    enableColumnPinning,
    getRowId,
    getSubRows,
    getRowCanExpand: enableExpanded
      ? getRowCanExpand
        ? (row) => getRowCanExpand(row.original)
        : () => true
      : undefined,
    onSortingChange: setSorting,
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: handleVisibilityChange,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
    onColumnPinningChange: setColumnPinning,
    onColumnSizingChange: setColumnSizing,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    autoResetExpanded: refreshing === undefined && !refreshScope ? undefined : false,
  });

  useEffect(() => {
    setColumnOrder(table.getAllLeafColumns().map((c) => c.id));
     
  }, []);

  useEffect(() => {
    if (tableRef) tableRef.current = table;
  });

  useEffect(() => {
    onRowSelectionChange?.(table.getSelectedRowModel().rows.map((r) => r.original));
     
  }, [rowSelection]);

  useEffect(() => {
    onSelectedRowIdsChange?.(Object.keys(rowSelection).filter((id) => rowSelection[id]));
    // The callback often closes over parent composition state; selection is
    // the event source and must not be re-emitted merely because its identity changes.
     
  }, [rowSelection]);

  // Sync external `selectedRowIds` (controlled mode) → internal rowSelection state.
  // Uses functional setState so we always compare against the latest internal state
  // (no stale closure of `rowSelection`). Returning `prev` when contents already
  // match prevents render loops when callers pass a fresh Set every render
  // (e.g. `new Set(rows.map(r => r.id))`).
  useEffect(() => {
    if (selectedRowIds === undefined) return;
    setRowSelection((prev) => {
      const currentKeys = Object.keys(prev).filter((k) => prev[k]);
      if (
        currentKeys.length === selectedRowIds.size &&
        currentKeys.every((id) => selectedRowIds.has(id))
      ) {
        return prev; // no change — same reference avoids re-render
      }
      const next: RowSelectionState = {};
      selectedRowIds.forEach((id) => {
        next[id] = true;
      });
      return next;
    });
  }, [selectedRowIds]);

  // ── Column drag ───────────────────────────────────────────────────────────
  const handleColDragStart = useCallback((colId: string) => setDraggingColId(colId), []);
  const handleColDragOver = useCallback((e: React.DragEvent, colId: string) => {
    e.preventDefault();
    setDragOverColId(colId);
  }, []);
  const handleColDrop = useCallback(
    (targetColId: string) => {
      if (!draggingColId || draggingColId === targetColId) {
        setDraggingColId(null);
        setDragOverColId(null);
        return;
      }
      const order = table.getAllLeafColumns().map((c) => c.id);
      const from = order.indexOf(draggingColId),
        to = order.indexOf(targetColId);
      if (from < 0 || to < 0) return;
      const next = [...order];
      next.splice(from, 1);
      next.splice(to, 0, draggingColId);
      setColumnOrder(next);
      setDraggingColId(null);
      setDragOverColId(null);
    },
    [draggingColId, table],
  );
  const handleColDragEnd = useCallback(() => {
    setDraggingColId(null);
    setDragOverColId(null);
  }, []);

  // ── Row drag ──────────────────────────────────────────────────────────────
  const handleRowDragStart = useCallback((idx: number) => setDraggingRowIdx(idx), []);
  const handleRowDragOver = useCallback((e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverRowIdx(idx);
  }, []);
  const handleRowDrop = useCallback(
    (targetIdx: number) => {
      if (draggingRowIdx === null || draggingRowIdx === targetIdx) {
        setDraggingRowIdx(null);
        setDragOverRowIdx(null);
        return;
      }
      const next = [...localData];
      const [moved] = next.splice(draggingRowIdx, 1);
      next.splice(targetIdx, 0, moved);
      setReordered({ source: sourceData, rows: next });
      onRowOrderChange?.(next);
      setDraggingRowIdx(null);
      setDragOverRowIdx(null);
    },
    [draggingRowIdx, localData, sourceData, onRowOrderChange],
  );
  const handleRowDragEnd = useCallback(() => {
    setDraggingRowIdx(null);
    setDragOverRowIdx(null);
  }, []);

  // ── Pinned cell style ─────────────────────────────────────────────────────
  const getPinnedStyle = (column: Column<TData, unknown>): React.CSSProperties => {
    const pinned = column.getIsPinned();
    if (!pinned) return {};
    return {
      position: "sticky",
      left: pinned === "left" ? `${column.getStart("left")}px` : undefined,
      right: pinned === "right" ? `${column.getAfter("right")}px` : undefined,
      zIndex: 1,
      willChange: "transform",
    };
  };

  const rows = table.getRowModel().rows;
  const visibleColCount = table.getVisibleLeafColumns().length;

  return (
    <div className={cn("flex flex-col gap-2", autoHeight ? "" : "h-full", className)}>
      {(enableColumnControls || refreshing !== undefined || refreshError) && (
        <div
          className={cn(
            "flex items-center justify-end gap-3",
            refreshing !== undefined && "min-h-9",
          )}
        >
          <p role="status" className="mr-auto text-p-sm text-muted-foreground">
            {loading
              ? "Loading results…"
              : refreshing
                ? "Refreshing… Showing previous results."
                : refreshError || ""}
          </p>
          {enableColumnControls && <DataGridColumnControls table={table} />}
        </div>
      )}

      <div
        className={cn(
          "relative rounded-lg border border-neutral-200 bg-white flex flex-col overflow-hidden",
          autoHeight ? "" : "flex-1 min-h-0",
        )}
      >
        <div
          ref={scrollContainerRef}
          className={cn("datagrid-scroll", autoHeight ? "" : "flex-1 min-h-0")}
          style={
            autoHeight && maxHeight == null
              ? { overflowX: "auto" }
              : { overflow: "auto", maxHeight }
          }
          onScroll={handleScroll}
        >
          <table
            data-slot="data-table"
            aria-busy={loading || refreshing || undefined}
            className="w-full text-p-sm border-separate border-spacing-0"
            style={{
              tableLayout: "fixed",
              width: table.getTotalSize() || "100%",
              minWidth: "100%",
            }}
          >
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <HeaderCell
                      key={header.id}
                      header={header}
                      table={table}
                      enableColumnOrdering={enableColumnOrdering}
                      enableColumnResizing={enableColumnResizing}
                      enableColumnPinning={enableColumnPinning}
                      draggingColId={draggingColId}
                      dragOverColId={dragOverColId}
                      onDragStart={handleColDragStart}
                      onDragOver={handleColDragOver}
                      onDrop={handleColDrop}
                      onDragEnd={handleColDragEnd}
                    />
                  ))}
                </tr>
              ))}
            </thead>

            {renderPinnedTop && <tbody>{renderPinnedTop(visibleColCount)}</tbody>}

            <tbody ref={bodyRef}>
              {loading ? (
                <SkeletonRows colCount={visibleColCount} rowCount={skeletonRows} />
              ) : (
                rows.map((row, rowIdx) => {
                  const fullSpanContent = renderFullSpanRow?.(row);
                  const isLastRow = rowIdx === rows.length - 1;
                  return (
                    <Fragment key={row.id}>
                      <tr
                        className={cn(
                          "transition-colors group/row",
                          "hover:bg-neutral-50",
                          row.getIsSelected() && "bg-brand-50",
                          draggingRowIdx === rowIdx && "opacity-40",
                          dragOverRowIdx === rowIdx && draggingRowIdx !== rowIdx && "bg-[#f5f0ff]",
                          onRowClick && "cursor-pointer",
                          getRowClassName?.(row),
                        )}
                        draggable={enableRowDrag}
                        onClick={() => onRowClick?.(row.original)}
                        onDragStart={() => enableRowDrag && handleRowDragStart(rowIdx)}
                        onDragOver={(e) => enableRowDrag && handleRowDragOver(e, rowIdx)}
                        onDrop={() => enableRowDrag && handleRowDrop(rowIdx)}
                        onDragEnd={handleRowDragEnd}
                      >
                        {fullSpanContent != null ? (
                          <td
                            colSpan={visibleColCount}
                            className={cn(
                              "px-3 py-2.5 text-p-sm text-neutral-700",
                              !isLastRow && "border-b border-neutral-200",
                              // Stick the section header below the column
                              // header (top-10 = 40px = thead h-10). z-15 sits
                              // below thead (z-20) so the column row stays on
                              // top during scroll. bg-neutral-50 is the
                              // canonical group-row tint and keeps the cell
                              // opaque while content scrolls behind it.
                              stickyFullSpanRows &&
                                stickyHeader &&
                                "sticky top-10 z-[15] bg-neutral-50",
                            )}
                          >
                            {fullSpanContent}
                          </td>
                        ) : (
                          row.getVisibleCells().map((cell) => {
                            const col = cell.column;
                            const pinned = col.getIsPinned();
                            // Per-column overrides via columnDef.meta:
                            //   cellClassName: extra utilities merged onto <td>
                            //   wrap: when true, drops the default truncation so
                            //         multi-line cell content can grow the row.
                            const cellMeta = col.columnDef.meta as
                              | {
                                  cellClassName?: string;
                                  wrap?: boolean;
                                  align?: "left" | "center" | "right";
                                }
                              | undefined;
                            const cellAlign = cellMeta?.align;
                            return (
                              <td
                                key={cell.id}
                                data-pinned={pinned || undefined}
                                style={{ width: col.getSize(), ...getPinnedStyle(col) }}
                                className={cn(
                                  "px-3 py-2.5 text-p-sm text-neutral-700",
                                  cellMeta?.wrap
                                    ? "align-top whitespace-normal break-words"
                                    : "whitespace-nowrap overflow-hidden text-ellipsis",
                                  cellAlign === "right" && "text-right",
                                  cellAlign === "center" && "text-center",
                                  !isLastRow && "border-b border-neutral-200",
                                  !pinned && row.getIsSelected() && "group-hover/row:bg-brand-50",
                                  pinned &&
                                    !row.getIsSelected() &&
                                    "bg-white group-hover/row:bg-neutral-50",
                                  pinned &&
                                    row.getIsSelected() &&
                                    "bg-brand-50 group-hover/row:bg-brand-50",
                                  cellMeta?.cellClassName,
                                )}
                              >
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            );
                          })
                        )}
                      </tr>

                      {row.getIsExpanded() && (
                        <tr className="bg-neutral-50">
                          <td colSpan={visibleColCount} className="p-0 border-b border-neutral-200">
                            <div className="border-t border-neutral-200 p-4">
                              {renderSubTable ? renderSubTable(row) : renderExpanded?.(row)}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>

            {renderPinnedBottom && <tfoot>{renderPinnedBottom(visibleColCount)}</tfoot>}
          </table>
        </div>
        {/* end scroll container */}

        {enablePagination &&
          (() => {
            const GROUP = 5;
            const groupStart = Math.floor((safePage - 1) / GROUP) * GROUP;
            const groupEnd = Math.min(groupStart + GROUP, totalPages);
            const from = (safePage - 1) * pageSize + 1;
            const to = Math.min(safePage * pageSize, totalCount);
            return (
              <div
                data-slot="table-pagination"
                className="border-t border-neutral-200 px-3 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-neutral-50 rounded-b-lg py-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-p-sm text-neutral-500">Rows per page</span>
                  <div className="relative">
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                      className="h-7 pl-2.5 pr-7 text-p-sm text-neutral-700 border border-neutral-200 rounded-md bg-white cursor-pointer outline-none appearance-none"
                    >
                      {pageSizeOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 size-3 text-neutral-500 pointer-events-none"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-p-sm text-neutral-500 whitespace-nowrap">
                    {from}–{to} of {totalCount}
                  </span>
                  {totalPages > 1 && (
                    <div className="flex items-center gap-0.5">
                      <PgBtn onClick={() => setPage((p) => p - 1)} disabled={safePage <= 1}>
                        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
                      </PgBtn>
                      {groupStart > 0 && (
                        <PgBtn onClick={() => setPage(groupStart)}>
                          <span className="text-p-sm">…</span>
                        </PgBtn>
                      )}
                      {Array.from(
                        { length: groupEnd - groupStart },
                        (_, i) => groupStart + i + 1,
                      ).map((p) => (
                        <PgBtn key={p} onClick={() => setPage(p)} active={p === safePage}>
                          <span className="text-p-sm">{p}</span>
                        </PgBtn>
                      ))}
                      {groupEnd < totalPages && (
                        <PgBtn onClick={() => setPage(groupEnd + 1)}>
                          <span className="text-p-sm">…</span>
                        </PgBtn>
                      )}
                      <PgBtn
                        onClick={() => setPage((p) => p + 1)}
                        disabled={safePage >= totalPages}
                      >
                        <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
                      </PgBtn>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
      </div>
    </div>
  );
}

function PgBtn({
  onClick,
  disabled,
  active,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex items-center justify-center size-7 rounded-md transition-colors",
        active
          ? "bg-neutral-100 text-neutral-900 font-medium"
          : disabled
            ? "text-neutral-300 cursor-default"
            : "text-neutral-500 hover:bg-neutral-100 cursor-pointer",
      )}
    >
      {children}
    </button>
  );
}
