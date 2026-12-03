import {
  useCallback,
  useEffect,
  useMemo,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";

type GridSelection = Record<string, boolean>;
interface SelectionTable {
  getState: () => { rowSelection: GridSelection };
  setRowSelection: (updater: (previous: GridSelection) => GridSelection) => void;
}
type TableRef = RefObject<SelectionTable | null>;

export function retainSelectionIds(
  previous: Set<string>,
  eligible: ReadonlySet<string>,
): Set<string> {
  if ([...previous].every((id) => eligible.has(id))) return previous;
  return new Set([...previous].filter((id) => eligible.has(id)));
}

export function retainSelectedRows<T>(
  previous: T[],
  eligible: ReadonlySet<string>,
  getId: (row: T) => string,
): T[] {
  if (previous.every((row) => eligible.has(getId(row)))) return previous;
  return previous.filter((row) => eligible.has(getId(row)));
}

export function retainGridSelection(
  previous: GridSelection,
  eligible: ReadonlySet<string>,
): GridSelection {
  if (Object.keys(previous).every((id) => !previous[id] || eligible.has(id))) return previous;
  return Object.fromEntries(
    Object.entries(previous).filter(([id, selected]) => !selected || eligible.has(id)),
  );
}

export function resolveSelectedRows<T>(
  rows: readonly T[],
  selection: GridSelection,
  getId: (row: T) => string,
): T[] {
  return rows.filter((row) => selection[getId(row)]);
}

function useEligibleIds<T>(rows: readonly T[], getId: (row: T) => string): Set<string> {
  const signature = JSON.stringify(rows.map(getId));
  return useMemo(() => new Set(JSON.parse(signature) as string[]), [signature]);
}
const recordId = (row: { id: string }) => row.id;

/** Membership is evaluated against the entire filtered set, never the current page. */
export function useFilteredSelectionIds<T extends { id: string }>(
  rows: readonly T[],
  selected: Set<string>,
  setSelected: Dispatch<SetStateAction<Set<string>>>,
  tableRef?: TableRef,
) {
  const eligible = useEligibleIds(rows, recordId);
  useEffect(() => {
    setSelected((previous) => retainSelectionIds(previous, eligible));
    tableRef?.current?.setRowSelection((previous) => retainGridSelection(previous, eligible));
  }, [eligible, selected, setSelected, tableRef]);
}

export function useFilteredRowSelection<T>(
  rows: readonly T[],
  selected: T[],
  setSelected: Dispatch<SetStateAction<T[]>>,
  tableRef?: TableRef,
  getId: (row: T) => string = recordId as (row: T) => string,
) {
  const eligible = useEligibleIds(rows, getId);
  useEffect(() => {
    setSelected((previous) => retainSelectedRows(previous, eligible, getId));
    tableRef?.current?.setRowSelection((previous) => retainGridSelection(previous, eligible));
  }, [eligible, selected, setSelected, tableRef, getId]);
  return useCallback(
    (pageRows: T[]) => {
      const grid = tableRef?.current;
      const next = grid ? resolveSelectedRows(rows, grid.getState().rowSelection, getId) : pageRows;
      setSelected((previous) =>
        previous.length === next.length && previous.every((row, index) => row === next[index])
          ? previous
          : next,
      );
    },
    [rows, setSelected, tableRef, getId],
  );
}
