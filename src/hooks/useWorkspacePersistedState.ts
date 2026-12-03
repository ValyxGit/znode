import { isFreshWorkspace, HINDWARE_EMPTY_COLLECTIONS } from "../shared/workspaceSeedPolicy";
import { useCallback, useMemo, useRef, type Dispatch, type SetStateAction } from "react";

import { PERSIST_PREFIX, usePersistedState } from "./usePersistedState";

type InitialWorkspaceValue<T> = T | ((workspaceId: string) => T);

function readLegacyValue<T>(key: string | undefined): { exists: boolean; value?: T } {
  if (!key || typeof window === "undefined") return { exists: false };
  try {
    const raw = window.localStorage.getItem(PERSIST_PREFIX + key);
    return raw === null ? { exists: false } : { exists: true, value: JSON.parse(raw) as T };
  } catch {
    return { exists: false };
  }
}

function readLegacyWorkspaceId(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PERSIST_PREFIX + "activeCustomerId");
    return raw === null ? fallback : (JSON.parse(raw) as string);
  } catch {
    return fallback;
  }
}

/**
 * Persist one logical value per workspace while retaining the familiar
 * `useState` API. When a legacy global key exists, it is exposed only to the
 * workspace that was active at migration time; other workspaces receive their
 * own clean seed and cannot leak or overwrite that data.
 */
export function useWorkspacePersistedState<T>(
  key: string,
  workspaceId: string,
  initial: InitialWorkspaceValue<T>,
  legacyKey?: string,
): [T, Dispatch<SetStateAction<T>>] {
  const [valuesByWorkspace, setValuesByWorkspace] = usePersistedState<Record<string, T>>(key, {});
  const legacy = useMemo(() => readLegacyValue<T>(legacyKey), [legacyKey]);
  const legacyWorkspaceId = useMemo(
    () => readLegacyWorkspaceId(workspaceId),
    // Capture the workspace that owned the old global value once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const initialForWorkspace = useCallback(
    (id: string): T =>
      typeof initial === "function" ? (initial as (id: string) => T)(id) : initial,
    [initial],
  );
  const fallbackForWorkspace = useCallback(
    (id: string): T =>
      isFreshWorkspace(id) && Object.prototype.hasOwnProperty.call(HINDWARE_EMPTY_COLLECTIONS, key)
        ? (HINDWARE_EMPTY_COLLECTIONS[key] as T)
        : legacy.exists && id === legacyWorkspaceId && !isFreshWorkspace(id)
          ? (legacy.value as T)
          : initialForWorkspace(id),
    [initialForWorkspace, key, legacy, legacyWorkspaceId],
  );

  const value = valuesByWorkspace[workspaceId] ?? fallbackForWorkspace(workspaceId);
  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (update) => {
      setValuesByWorkspace((previous) => {
        const current = previous[workspaceId] ?? fallbackForWorkspace(workspaceId);
        const next = typeof update === "function" ? (update as (value: T) => T)(current) : update;
        return { ...previous, [workspaceId]: next };
      });
    },
    [fallbackForWorkspace, setValuesByWorkspace, workspaceId],
  );

  return [value, setValue];
}

/** Isolate Hindware while retaining the original shared state for other demos. */
export function useHindwareIsolatedState<T>(
  legacyKey: string,
  workspaceId: string,
  demo: T,
  empty: T,
): [T, Dispatch<SetStateAction<T>>] {
  const legacy = usePersistedState<T>(legacyKey, demo);
  const emptyRef = useRef(empty);
  const hindware = useWorkspacePersistedState<T>(
    legacyKey + "ByWorkspaceV1",
    workspaceId,
    emptyRef.current,
  );
  return isFreshWorkspace(workspaceId) ? hindware : legacy;
}
