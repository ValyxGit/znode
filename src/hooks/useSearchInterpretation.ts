import { requestApi } from "../shared/lib/api";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTimeZone } from "../context/TimeZoneContext";
import { useApp } from "../context/AppContext";
import type { SearchScope } from "../features/search/engine";
import type { SearchClarification } from "../features/search/history";
import { interpretDemoSearch, type DemoInvoiceRanking } from "../features/search/demo";

const frontendDemo = import.meta.env.DEV || import.meta.env.VITE_SEARCH_FRONTEND_DEMO === "true";

export interface SearchInterpretationState {
  source: string;
  scope: SearchScope;
  status: "idle" | "pending" | "ready";
  query?: string;
  clarification?: string;
  explanation?: string;
  ranking?: DemoInvoiceRanking;
  error?: string;
}
export function useSearchInterpretation(draft: string, scope: SearchScope, open: boolean) {
  const { companyTimeZone } = useTimeZone();
  const { activeCustomerId } = useApp();
  const [state, setState] = useState<SearchInterpretationState>({
    source: "",
    scope: "all",
    status: "idle",
  });
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const contextKey = `${activeCustomerId}:${companyTimeZone}`;
  const contextRef = useRef(contextKey);
  const invalidate = useCallback(() => {
    generation.current++;
    controller.current?.abort();
    controller.current = null;
  }, []);
  function cancel() {
    invalidate();
    setState({ source: draft, scope, status: "idle" });
  }
  useEffect(() => {
    const contextChanged = contextRef.current !== contextKey;
    contextRef.current = contextKey;
    invalidate();
    setState((current) =>
      !contextChanged &&
      current.source === draft &&
      current.scope === scope &&
      current.status === "ready"
        ? current
        : { source: draft, scope, status: "idle" },
    );
    return invalidate;
  }, [draft, scope, open, contextKey, invalidate]);

  async function submit(
    query: string,
    selectedScope: SearchScope,
    clarifications?: SearchClarification[],
  ) {
    if (controller.current && !controller.current.signal.aborted) return null;
    invalidate();
    const revision = generation.current;
    const request = new AbortController();
    controller.current = request;
    setState({ source: query, scope: selectedScope, status: "pending" });
    const parts = new Intl.DateTimeFormat("en", {
      timeZone: companyTimeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const part = (type: string) => parts.find((value) => value.type === type)?.value;
    try {
      if (frontendDemo) {
        const result = interpretDemoSearch(
          query,
          selectedScope,
          `${part("year")}-${part("month")}-${part("day")}`,
          clarifications,
        );
        const next: SearchInterpretationState = {
          source: query,
          scope: selectedScope,
          status: "ready",
          ...("unsupported" in result ? { error: result.unsupported } : result),
        };
        setState(next);
        return next;
      }
      const response = await requestApi("/api/search/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Valyx-Search": "1" },
        body: JSON.stringify({
          query,
          scope: selectedScope,
          timeZone: companyTimeZone,
          today: `${part("year")}-${part("month")}-${part("day")}`,
          ...(clarifications?.length ? { clarifications } : {}),
        }),
        signal: request.signal,
      });
      const body = (await response.json()) as {
        query?: unknown;
        clarification?: unknown;
        unsupported?: unknown;
        error?: unknown;
      };
      if (revision !== generation.current || request.signal.aborted) return null;
      const next: SearchInterpretationState = {
        source: query,
        scope: selectedScope,
        status: "ready",
      };
      if (!response.ok)
        next.error =
          typeof body.error === "string"
            ? body.error
            : "Search interpretation is unavailable. Try again.";
      else if (typeof body.query === "string") next.query = body.query;
      else if (typeof body.clarification === "string") next.clarification = body.clarification;
      else
        next.error =
          typeof body.unsupported === "string"
            ? body.unsupported
            : "Could not interpret this search.";
      setState(next);
      return next;
    } catch {
      if (revision === generation.current && !request.signal.aborted)
        setState({
          source: query,
          scope: selectedScope,
          status: "ready",
          error: "Could not reach search interpretation. Retry or search these words.",
        });
      return null;
    } finally {
      if (revision === generation.current) controller.current = null;
    }
  }
  return {
    frontendDemo,
    state:
      contextRef.current === contextKey && state.source === draft && state.scope === scope
        ? state
        : { source: draft, scope, status: "idle" as const },
    submit,
    cancel,
  };
}
