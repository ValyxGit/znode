import { SEARCH_KIND_LABELS, type SearchScope } from "../engine";
import type { SearchClarification } from "../query";
export type { SearchClarification } from "../query";

export interface SearchHistoryEntry {
  id: string;
  query: string;
  scope: SearchScope;
  origin: "typed" | "voice";
  submittedAt: number;
  clarifications?: SearchClarification[];
  keywordFallback?: boolean;
}

type HistoryStorage = Pick<Storage, "getItem" | "setItem">;
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 500;
const MAX_STORAGE_LENGTH = 1_000_000;

function storageKey(userId: string, workspaceId: string) {
  return `valyx.search-history.v1:${JSON.stringify([userId, workspaceId])}`;
}

function validClarifications(value: unknown): value is SearchClarification[] {
  return (
    Array.isArray(value) &&
    value.length <= 5 &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        !Array.isArray(item) &&
        typeof item.question === "string" &&
        item.question.trim().length > 0 &&
        item.question.length <= 512 &&
        typeof item.answer === "string" &&
        item.answer.trim().length > 0 &&
        item.answer.length <= 512,
    )
  );
}

function normalizeEntries(entries: unknown, now: number): SearchHistoryEntry[] {
  if (!Array.isArray(entries)) return [];
  const ids = new Set<string>();
  let serializedLength = 2;
  return entries
    .filter((entry): entry is SearchHistoryEntry => {
      if (!entry || typeof entry !== "object") return false;
      const value = entry as Partial<SearchHistoryEntry>;
      return (
        typeof value.id === "string" &&
        value.id.length > 0 &&
        value.id.length <= 128 &&
        typeof value.query === "string" &&
        value.query.trim().length > 0 &&
        value.query.length <= 512 &&
        typeof value.scope === "string" &&
        (value.scope === "all" ||
          Object.prototype.hasOwnProperty.call(SEARCH_KIND_LABELS, value.scope)) &&
        (value.origin === "typed" || value.origin === "voice") &&
        typeof value.submittedAt === "number" &&
        Number.isFinite(value.submittedAt) &&
        value.submittedAt > now - RETENTION_MS &&
        value.submittedAt <= now &&
        (value.clarifications === undefined || validClarifications(value.clarifications)) &&
        (value.keywordFallback === undefined || typeof value.keywordFallback === "boolean")
      );
    })
    .sort((a, b) => b.submittedAt - a.submittedAt)
    .filter((entry) => {
      if (ids.has(entry.id)) return false;
      ids.add(entry.id);
      return true;
    })
    .slice(0, MAX_ENTRIES)
    .map(({ id, query, scope, origin, submittedAt, clarifications, keywordFallback }) => ({
      id,
      query,
      scope,
      origin,
      submittedAt,
      ...(keywordFallback ? { keywordFallback } : {}),
      ...(clarifications
        ? { clarifications: clarifications.map(({ question, answer }) => ({ question, answer })) }
        : {}),
    }))
    .filter((entry) => {
      serializedLength += JSON.stringify(entry).length + 1;
      return serializedLength <= MAX_STORAGE_LENGTH;
    });
}

/** Device-local convenience only; callers must provide the current user and workspace. */
export function readSearchHistory(
  storage: HistoryStorage,
  userId: string,
  workspaceId: string,
  now = Date.now(),
): SearchHistoryEntry[] {
  if (!userId || !workspaceId) return [];
  try {
    const raw = storage.getItem(storageKey(userId, workspaceId));
    if (!raw) return [];
    const entries = normalizeEntries(raw.length <= MAX_STORAGE_LENGTH ? JSON.parse(raw) : [], now);
    // Persist pruning so expired queries do not remain on the device after a read.
    writeSearchHistory(storage, userId, workspaceId, entries, now);
    return entries;
  } catch {
    writeSearchHistory(storage, userId, workspaceId, [], now);
    return [];
  }
}

export function writeSearchHistory(
  storage: HistoryStorage,
  userId: string,
  workspaceId: string,
  entries: SearchHistoryEntry[],
  now = Date.now(),
): boolean {
  if (!userId || !workspaceId) return false;
  try {
    storage.setItem(
      storageKey(userId, workspaceId),
      JSON.stringify(normalizeEntries(entries, now)),
    );
    return true;
  } catch {
    return false;
  }
}

export function addSearchHistory(
  storage: HistoryStorage,
  userId: string,
  workspaceId: string,
  entry: SearchHistoryEntry,
  now = Date.now(),
): SearchHistoryEntry[] {
  if (!userId || !workspaceId) return [];
  const entries = normalizeEntries(
    [entry, ...readSearchHistory(storage, userId, workspaceId, now)],
    now,
  );
  return writeSearchHistory(storage, userId, workspaceId, entries, now)
    ? entries
    : readSearchHistory(storage, userId, workspaceId, now);
}

export function deleteSearchHistory(
  storage: HistoryStorage,
  userId: string,
  workspaceId: string,
  id: string,
  now = Date.now(),
): SearchHistoryEntry[] {
  const previous = readSearchHistory(storage, userId, workspaceId, now);
  const entries = previous.filter((entry) => entry.id !== id);
  return writeSearchHistory(storage, userId, workspaceId, entries, now) ? entries : previous;
}

export function clearSearchHistory(
  storage: HistoryStorage,
  userId: string,
  workspaceId: string,
): boolean {
  return writeSearchHistory(storage, userId, workspaceId, []);
}

export function getRecentSearchHistory(entries: SearchHistoryEntry[]): SearchHistoryEntry[] {
  const seen = new Set<string>();
  return [...entries]
    .sort((a, b) => b.submittedAt - a.submittedAt)
    .filter((entry) => {
      const key = JSON.stringify([entry.query.trim().toLowerCase(), entry.scope]);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5);
}
