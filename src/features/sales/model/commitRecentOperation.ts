/** Commit against the current rows; transforms must return a new record without mutation. */
export function applyOperationToDocument<T extends { id: string }>(
  rows: T[],
  id: string,
  expectedRevision: string,
  transform: (record: T) => T,
): { rows: T[]; error?: string } {
  const index = rows.findIndex((record) => record.id === id);
  if (index === -1) return { rows, error: "This document no longer exists." };

  try {
    if (JSON.stringify(rows[index]) !== expectedRevision) {
      return {
        rows,
        error: "This document changed after finalisation was requested. Review it and try again.",
      };
    }
    const updated = transform(rows[index]);
    return { rows: rows.map((record, rowIndex) => (rowIndex === index ? updated : record)) };
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error ?? "");
    return { rows, error: reason.trim() || "Could not finalise this document. Try again." };
  }
}
