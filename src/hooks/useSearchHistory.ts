import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import {
  readSearchHistory,
  addSearchHistory,
  deleteSearchHistory,
  clearSearchHistory,
  getRecentSearchHistory,
  type SearchHistoryEntry,
  type SearchClarification,
} from "../features/search/history";
import type { SearchScope } from "../features/search/engine";

export function useSearchHistory() {
  const { currentUser } = useAuth();
  const { activeCustomerId } = useApp();
  const userId = currentUser?.id ?? "demo-session";
  const key = `${userId}:${activeCustomerId}`;
  const [state, setState] = useState<{ key: string; entries: SearchHistoryEntry[] }>({
    key,
    entries: [],
  });
  useEffect(() => {
    try {
      setState({ key, entries: readSearchHistory(localStorage, userId, activeCustomerId) });
    } catch {
      setState({ key, entries: [] });
    }
  }, [key, userId, activeCustomerId]);
  const entries = state.key === key ? state.entries : [];
  return {
    entries,
    recent: getRecentSearchHistory(entries),
    record(
      query: string,
      scope: SearchScope,
      origin: "voice" | "typed",
      clarifications?: SearchClarification[],
      keywordFallback = false,
    ) {
      try {
        const entryId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const next = addSearchHistory(localStorage, userId, activeCustomerId, {
          id: entryId,
          query,
          scope,
          origin,
          submittedAt: Date.now(),
          ...(keywordFallback ? { keywordFallback } : {}),
          ...(clarifications?.length ? { clarifications } : {}),
        });
        if (!next.some((entry) => entry.id === entryId))
          toast.error("Search history could not be saved on this device.");
        setState({
          key,
          entries: next,
        });
      } catch {
        toast.error("Search history could not be saved on this device.");
      }
    },
    remove(id: string) {
      try {
        const next = deleteSearchHistory(localStorage, userId, activeCustomerId, id);
        if (next.some((entry) => entry.id === id)) toast.error("Could not delete this search.");
        setState({ key, entries: next });
      } catch {
        toast.error("Could not delete this search.");
      }
    },
    clear() {
      try {
        if (!clearSearchHistory(localStorage, userId, activeCustomerId)) {
          toast.error("Could not clear search history.");
          return;
        }
        setState({ key, entries: [] });
      } catch {
        toast.error("Could not clear search history.");
      }
    },
  };
}
