/** The sort worker: sorts a large column off the page's thread. Holds no data between requests. */
import type { SortColumn } from './sheetCells';
import { sortColumnOrder, type SortDirection } from './spreadsheetSort';

const scope = self as unknown as {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  onmessage: ((event: MessageEvent<{ id: number; column: SortColumn; direction: SortDirection }>) => void) | null;
};

scope.onmessage = ({ data: { id, column, direction } }) => {
  try {
    const order = sortColumnOrder(column, direction);
    scope.postMessage({ id, order }, [order.buffer]);
  } catch (error) {
    scope.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
};

scope.postMessage({ type: 'ready' });
