/**
 * Runs SheetJS and large sorts in Web Workers, so the page stays responsive while a big file is read.
 *
 * The workers are inlined (Vite `?worker&inline`): znode is loaded from another origin through module
 * federation, and a browser only starts a worker from a script on the page's own origin. Where workers can't
 * start at all (no `Worker`, or a content security policy that blocks `blob:` workers), the same code runs on
 * the main thread instead.
 */
import type { SortColumn } from './sheetCells';
import { handleXlsx, type XlsxReply, type XlsxRequest } from './spreadsheetRead';
import { sortColumnOrder, type SortDirection } from './spreadsheetSort';

type WorkerConstructor = new () => Worker;

const START_TIMEOUT = 15_000;

/**
 * Starts a worker and waits for its "ready" message. Null when workers can't run here; nothing has been sent
 * to it yet, so the caller can fall back without losing a transferred buffer.
 */
async function startWorker(load: () => Promise<{ default: WorkerConstructor }>): Promise<Worker | null> {
  if (typeof Worker === 'undefined') return null;
  let worker: Worker;
  try {
    const { default: Constructor } = await load();
    worker = new Constructor();
  } catch {
    return null;
  }
  return new Promise((resolve) => {
    const fail = () => {
      clearTimeout(timer);
      worker.terminate();
      resolve(null);
    };
    // A worker that never says it started is as good as none.
    const timer = setTimeout(fail, START_TIMEOUT);
    worker.onmessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type !== 'ready') return;
      clearTimeout(timer);
      resolve(worker);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      fail();
    };
  });
}

const abortError = (signal: AbortSignal) =>
  signal.reason instanceof Error ? signal.reason : new DOMException('The read was stopped.', 'AbortError');

/**
 * Reads or writes a workbook in a worker of its own, ended when the job is done or `signal` aborts.
 * Without workers, runs on the main thread.
 */
export async function runXlsx(
  request: XlsxRequest,
  transfer: Transferable[],
  signal?: AbortSignal,
): Promise<XlsxReply> {
  const worker = await startWorker(() => import('./spreadsheetXlsx.worker?worker&inline'));
  if (signal?.aborted) {
    worker?.terminate();
    throw abortError(signal);
  }
  if (!worker) {
    const XLSX = await import('xlsx');
    return (await handleXlsx(XLSX, request)).reply;
  }
  return new Promise<XlsxReply>((resolve, reject) => {
    const finish = () => {
      worker.terminate();
      signal?.removeEventListener('abort', onAbort);
    };
    const onAbort = () => {
      finish();
      reject(abortError(signal!));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
    worker.onmessage = (event: MessageEvent<XlsxReply | { type: 'error'; message: string }>) => {
      finish();
      if (event.data.type === 'error') reject(new Error(event.data.message));
      else resolve(event.data);
    };
    // After "ready", a worker error is the file's: out of memory on a huge sheet, for one.
    worker.onerror = (event) => {
      event.preventDefault();
      finish();
      reject(new Error('This file is too large to show here. Download it to see everything.'));
    };
    worker.postMessage(request, transfer);
  });
}

// Sorts share one small worker, started on the first large sort and kept: it holds no data between sorts.
let sortWorker: Promise<Worker | null> | null = null;
const pending = new Map<number, { resolve: (order: Uint32Array) => void; reject: (error: Error) => void }>();
let nextId = 0;

function getSortWorker() {
  sortWorker ??= startWorker(() => import('./spreadsheetSort.worker?worker&inline')).then((worker) => {
    if (!worker) return null;
    worker.onmessage = (event: MessageEvent<{ id: number; order?: Uint32Array; error?: string }>) => {
      const job = pending.get(event.data.id);
      pending.delete(event.data.id);
      if (event.data.order) job?.resolve(event.data.order);
      else job?.reject(new Error(event.data.error ?? 'Couldn’t sort this column.'));
    };
    worker.onerror = (event) => {
      event.preventDefault();
      worker.terminate();
      sortWorker = null;
      for (const job of pending.values()) job.reject(new Error('Couldn’t sort this column.'));
      pending.clear();
    };
    return worker;
  });
  return sortWorker;
}

/** Sorts in the sort worker, or on the main thread where workers can't run. */
export async function sortInWorker(column: SortColumn, direction: SortDirection): Promise<Uint32Array> {
  const worker = await getSortWorker();
  if (!worker) return sortColumnOrder(column, direction);
  const id = (nextId += 1);
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    worker.postMessage({ id, column, direction }, [
      column.starts.buffer as ArrayBuffer,
      column.ends.buffer as ArrayBuffer,
      column.keys.buffer as ArrayBuffer,
    ]);
  });
}
