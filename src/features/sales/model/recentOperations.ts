export type RecentOperationScope = "invoices" | "credit-notes" | "debit-notes";

export interface RecentOperationDocument {
  id: string;
  number: string;
  type: string;
  customerName: string;
  date: string;
  netPayable: number;
  currency: string;
}

export interface RecentOperation {
  id: string;
  workspaceId: string;
  scope: RecentOperationScope;
  document: Readonly<RecentOperationDocument>;
  actionDate: string;
  status: "in-progress" | "succeeded" | "failed";
  error?: string;
}

/** Session-only tracking. Completion reflects the executor, not an elapsed timer. */
export function createRecentOperationsStore() {
  let snapshot: readonly RecentOperation[] = [];
  let sequence = 0;
  const listeners = new Set<() => void>();
  const pending = new Set<string>();
  const publish = (next: readonly RecentOperation[]) => {
    snapshot = next;
    listeners.forEach((listener) => listener());
  };

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    enqueue(
      workspaceId: string,
      scope: RecentOperationScope,
      documents: readonly RecentOperationDocument[],
      execute: (document: Readonly<RecentOperationDocument>) => Promise<void>,
    ): number {
      const accepted: { operation: RecentOperation; key: string }[] = [];
      const actionDate = new Date().toISOString();
      for (const document of documents) {
        const key = JSON.stringify([workspaceId, scope, document.id]);
        if (pending.has(key)) continue;
        pending.add(key);
        accepted.push({
          key,
          operation: {
            id: `finalise-${Date.now()}-${++sequence}`,
            workspaceId,
            scope,
            document: Object.freeze({ ...document }),
            actionDate,
            status: "in-progress",
          },
        });
      }
      if (!accepted.length) return 0;
      publish([...accepted.map(({ operation }) => operation), ...snapshot]);
      for (const { operation, key } of accepted) {
        void Promise.resolve()
          .then(() => execute(operation.document))
          .then(
            () => {
              pending.delete(key);
              publish(
                snapshot.map((item) =>
                  item.id === operation.id ? { ...item, status: "succeeded" } : item,
                ),
              );
            },
            (error: unknown) => {
              pending.delete(key);
              const reason = error instanceof Error ? error.message : String(error ?? "");
              publish(
                snapshot.map((item) =>
                  item.id === operation.id
                    ? {
                        ...item,
                        status: "failed",
                        error: reason.trim() || "Could not finalise this document. Try again.",
                      }
                    : item,
                ),
              );
            },
          );
      }
      return accepted.length;
    },
  };
}
