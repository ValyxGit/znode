import { migrateHindwareCollection } from '../shared/workspaceSeedPolicy';
/**
 * usePersistedState — useState that mirrors its value into localStorage.
 *
 * Same API as useState, plus:
 *   • Reads the initial value from localStorage on first render (with a
 *     SSR-safe guard for the case where window is undefined).
 *   • Debounces writes (150 ms) so rapid edits don't thrash storage.
 *   • Falls back silently if storage is unavailable or quota is exceeded.
 *
 * Schema versioning: every key is namespaced under `PERSIST_PREFIX`. Bump the
 * prefix when you make a breaking change to any persisted shape — old data is
 * then ignored instead of crashing readers.
 *
 * Clearing: use `clearPersistedState()` (e.g. from a Settings "Reset local
 * data" button) to wipe every key under the current prefix.
 */
import { useState, useEffect, useRef, type Dispatch, type SetStateAction } from 'react';

export const PERSIST_PREFIX = 'valyx:v1:';

export function usePersistedState<T>(
  key: string,
  initial: T,
  normalize?: (value: T) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const fullKey = PERSIST_PREFIX + key;

  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    try {
      const raw = window.localStorage.getItem(fullKey);
      const stored = raw === null ? initial : (JSON.parse(raw) as T);
      const migrated = migrateHindwareCollection(key, fullKey, stored, window.localStorage);
      return normalize ? normalize(migrated) : migrated;
    } catch {
      return initial;
    }
  });

  // Debounced write — coalesces rapid edits (e.g. typing in a form) into a
  // single localStorage roundtrip per ~150 ms.
  const writeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (writeTimer.current) clearTimeout(writeTimer.current);
    writeTimer.current = setTimeout(() => {
      try {
        window.localStorage.setItem(fullKey, JSON.stringify(state));
      } catch {
        // Quota exceeded / disabled storage — silently ignore. The app keeps
        // working with in-memory state; persistence is best-effort.
      }
    }, 150);
    return () => {
      if (writeTimer.current) clearTimeout(writeTimer.current);
    };
  }, [fullKey, state]);

  return [state, setState];
}

/**
 * Wipe every localStorage key under the current PERSIST_PREFIX. Returns the
 * number of keys removed. Useful for a "Reset local data" button.
 */
export function clearPersistedState(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PERSIST_PREFIX)) toRemove.push(k);
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
    return toRemove.length;
  } catch {
    return 0;
  }
}
