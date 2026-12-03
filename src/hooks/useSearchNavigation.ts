import { useContext, useMemo } from "react";
import { SearchNavigationContext } from "../lib/search/navigation";
import type { SearchKind } from "../features/search/engine";

export function useSearchNavigation() {
  const context = useContext(SearchNavigationContext);
  if (!context) throw new Error("Search navigation requires SearchNavigationProvider");
  return context;
}
/** Live-query membership, scoped to its destination; preview IDs are never persisted. */
export function useSearchListRows<T extends { id: string }>(
  kind: SearchKind,
  rows: readonly T[],
  getDocumentId?: (row: T) => string,
): T[] {
  const { isLandingFor, eligibleIds } = useSearchNavigation();
  const active = isLandingFor(kind);
  return useMemo(
    () =>
      active && eligibleIds
        ? rows.filter((row) =>
            eligibleIds.has(getDocumentId ? getDocumentId(row) : `${kind}:${row.id}`),
          )
        : [...rows],
    [kind, rows, active, eligibleIds, getDocumentId],
  );
}
