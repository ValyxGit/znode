/** The reader worker: SheetJS reads and writes workbooks here, so a large file never blocks the page. */
import * as XLSX from 'xlsx';
import { handleXlsx, type XlsxRequest } from './spreadsheetRead';

const scope = self as unknown as {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  onmessage: ((event: MessageEvent<XlsxRequest>) => Promise<void>) | null;
};

scope.onmessage = async (event) => {
  try {
    const { reply, transfer } = await handleXlsx(XLSX, event.data);
    scope.postMessage(reply, transfer);
  } catch (error) {
    scope.postMessage({ type: 'error', message: error instanceof Error ? error.message : String(error) });
  }
};

// Says it started, so the page knows a failure after this is the file's, not the worker's.
scope.postMessage({ type: 'ready' });
