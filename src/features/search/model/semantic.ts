import type { SearchDocument, SearchHit } from "../engine";

export const SEMANTIC_MODEL = "Xenova/all-MiniLM-L6-v2";
export const SEMANTIC_MODEL_REVISION = "751bff37182d3f1213fa05d7196b954e230abad9";
export const SEMANTIC_MAX_DOCUMENTS = 2_000;
export const SEMANTIC_MAX_TEXT_LENGTH = 2_000;
export interface SemanticDocument {
  id: string;
  text: string;
}
export interface SemanticRank {
  id: string;
  score: number;
}

export function createSemanticQuery(text: string): string {
  return `meaning:${JSON.stringify(text.trim())}`;
}

/** Similarity is for descriptive text only; financial predicates require structured search. */
export function parseSemanticQuery(query: string): { text?: string; error?: string } | null {
  if (!/^\s*meaning\s*:/i.test(query)) return null;
  const match = query.trim().match(/^meaning\s*:\s*("(?:[^"\\]|\\.)*")$/i);
  if (!match) return { error: 'Use meaning:"a phrase" by itself for similar text.' };
  let text: string;
  try {
    text = JSON.parse(match[1]) as string;
  } catch {
    return { error: "Close the quoted phrase." };
  }
  if (!text.trim() || text.length > 512) return { error: "Enter a phrase under 512 characters." };
  if (
    /[:<>]|\b(?:overdue|outstanding|paid|unpaid|payment|payments|invoice|invoices|renewal|renewals|due|amount|amounts|balance|balances|status|currency|inr|usd|eur|today|yesterday|tomorrow|days?|weeks?|months?|years?|before|after|between|above|below|greater|less|recent|last|next|september|january|february|march|april|may|june|july|august|october|november|december)\b|\d/i.test(
      text,
    )
  )
    return {
      error:
        "Use regular search for financial conditions, dates, statuses or amounts. Similar text searches descriptions only.",
    };
  return { text: text.trim() };
}

export function cosineSimilarity(a: ArrayLike<number>, b: ArrayLike<number>): number {
  if (a.length !== b.length || !a.length) return 0;
  let dot = 0,
    left = 0,
    right = 0;
  for (let i = 0; i < a.length; i++) {
    if (!Number.isFinite(a[i]) || !Number.isFinite(b[i])) return 0;
    dot += a[i] * b[i];
    left += a[i] * a[i];
    right += b[i] * b[i];
  }
  return left > 0 && right > 0 ? Math.max(-1, Math.min(1, dot / Math.sqrt(left * right))) : 0;
}

export function rankSemanticVectors(
  query: ArrayLike<number>,
  documents: { id: string; vector: ArrayLike<number> }[],
): SemanticRank[] {
  const unique = new Map(documents.map((document) => [document.id, document]));
  return [...unique.values()]
    .map((document) => ({ id: document.id, score: cosineSimilarity(query, document.vector) }))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Lazily starts the real model worker only when search is explicitly requested. */
export function createSemanticSearch() {
  let worker: Worker | null = null;
  let generation = 0;
  let pending: { reject: (error: Error) => void; cleanup: () => void } | null = null;
  const dispose = () => {
    generation++;
    const previous = pending;
    pending = null;
    previous?.cleanup();
    worker?.terminate();
    worker = null;
    previous?.reject(new DOMException("Similar text search cancelled", "AbortError"));
  };
  const search = (
    query: string,
    documents: SemanticDocument[],
    signal: AbortSignal,
    onProgress?: (label: string) => void,
  ): Promise<SemanticRank[]> => {
    if (signal.aborted)
      return Promise.reject(new DOMException("Similar text search cancelled", "AbortError"));
    if (!query.trim() || query.length > 512)
      return Promise.reject(new Error("Enter a phrase under 512 characters."));
    if (documents.length > SEMANTIC_MAX_DOCUMENTS)
      return Promise.reject(
        new Error(
          "Similar text supports up to 2,000 loaded descriptions. Narrow the loaded scope first.",
        ),
      );
    if (!documents.length) return Promise.resolve([]);
    if (pending) dispose();
    return new Promise((resolve, reject) => {
      const request = ++generation;
      try {
        worker ??= new Worker(new URL("../../../lib/search/semantic.worker.ts", import.meta.url), {
          type: "module",
        });
      } catch {
        reject(new Error("Similar text couldn't start on this device."));
        return;
      }
      const active = worker;
      const finish = () => {
        clearTimeout(timeout);
        signal.removeEventListener("abort", abort);
        active.onmessage = null;
        active.onerror = null;
        if (request === generation) pending = null;
      };
      const fail = (error: Error) => {
        finish();
        active.terminate();
        if (worker === active) worker = null;
        reject(error);
      };
      const abort = () => {
        if (request === generation) dispose();
      };
      const timeout = setTimeout(
        () =>
          fail(new Error("Similar text took too long. Try again with fewer loaded descriptions.")),
        180_000,
      );
      pending = { reject, cleanup: finish };
      signal.addEventListener("abort", abort, { once: true });
      active.onmessage = (event: MessageEvent) => {
        if (request !== generation || event.data.request !== request) return;
        if (event.data.type === "progress") onProgress?.(event.data.label);
        else if (event.data.type === "result") {
          finish();
          resolve(event.data.results as SemanticRank[]);
        } else if (event.data.type === "error") fail(new Error(event.data.error));
      };
      active.onerror = () =>
        fail(
          new Error(
            "Similar text couldn't load or run on this device. Check your connection and try again.",
          ),
        );
      onProgress?.("Loading similar text model on your device…");
      try {
        active.postMessage({
          request,
          query,
          documents: documents.map((document) => ({
            id: document.id,
            text: document.text.slice(0, SEMANTIC_MAX_TEXT_LENGTH),
          })),
        });
      } catch {
        fail(new Error("Similar text couldn't start. Try again."));
      }
    });
  };
  return { search, dispose };
}

let shared: ReturnType<typeof createSemanticSearch> | undefined;
let queue: Promise<unknown> = Promise.resolve();
const rankingCache = new Map<string, SemanticRank[]>();
type SharedJob = {
  controller: AbortController;
  listeners: Set<(label: string) => void>;
  promise: Promise<SemanticRank[]>;
  label: string;
};
const jobs = new Map<string, SharedJob>();
export async function rankSemanticDocuments(
  queryText: string,
  documents: SearchDocument[],
  signal: AbortSignal,
  onStatus: (label: string) => void,
): Promise<SearchHit[]> {
  if (signal.aborted) throw new DOMException("Similar text search cancelled", "AbortError");
  const checked = parseSemanticQuery(createSemanticQuery(queryText));
  if (checked?.error) throw new Error(checked.error);
  const allowed = documents.filter((document) =>
    ["product", "contract", "communication"].includes(document.kind),
  );
  const byId = new Map(allowed.map((document) => [document.id, document]));
  const corpus = [...byId.values()].map((document) => ({
    id: document.id,
    text: [document.title, ...document.keywords].join(" ").slice(0, SEMANTIC_MAX_TEXT_LENGTH),
  }));
  if (corpus.length > SEMANTIC_MAX_DOCUMENTS)
    throw new Error(
      "Similar text supports up to 2,000 loaded descriptions. Narrow the loaded scope first.",
    );
  if (!corpus.length) return [];
  const key = JSON.stringify([queryText, corpus]);
  const hits = (results: SemanticRank[]): SearchHit[] =>
    results.flatMap((result) => {
      const document = byId.get(result.id);
      return document
        ? [{ document, score: result.score, fuzzy: false, matchedText: "Similar text" }]
        : [];
    });
  const cached = rankingCache.get(key);
  if (cached) return hits(cached);
  shared ??= createSemanticSearch();
  let job = jobs.get(key);
  if (job?.controller.signal.aborted) {
    jobs.delete(key);
    job = undefined;
  }
  if (!job) {
    const controller = new AbortController();
    const created: SharedJob = {
      controller,
      listeners: new Set(),
      label: "Waiting for similar text search…",
      promise: Promise.resolve([]),
    };
    created.promise = queue
      .catch(() => undefined)
      .then(() =>
        shared!.search(queryText, corpus, controller.signal, (label) => {
          created.label = label;
          for (const listener of created.listeners) listener(label);
        }),
      )
      .then((results) => {
        if (!controller.signal.aborted) {
          rankingCache.set(key, results);
          while (rankingCache.size > 2) rankingCache.delete(rankingCache.keys().next().value!);
        }
        return results;
      })
      .finally(() => {
        if (jobs.get(key) === created) jobs.delete(key);
      });
    queue = created.promise.catch(() => undefined);
    jobs.set(key, created);
    job = created;
  }
  const active = job;
  return new Promise<SearchHit[]>((resolve, reject) => {
    const listener = (label: string) => onStatus(label);
    active.listeners.add(listener);
    const cleanup = () => {
      signal.removeEventListener("abort", abort);
      active.listeners.delete(listener);
    };
    const abort = () => {
      cleanup();
      if (!active.listeners.size) active.controller.abort();
      reject(new DOMException("Similar text search cancelled", "AbortError"));
    };
    signal.addEventListener("abort", abort, { once: true });
    onStatus(active.label);
    active.promise.then(
      (results) => {
        cleanup();
        if (!signal.aborted) resolve(hits(results));
      },
      (error) => {
        cleanup();
        reject(error);
      },
    );
  });
}
