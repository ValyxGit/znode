import { useCallback, useEffect, useRef, useState } from "react";
import { parseSemanticQuery, rankSemanticDocuments } from "../features/search/semantic";
import type { SearchDocument, SearchScope } from "../features/search/engine";
import type { UniversalSearchResponse } from "../features/search/searchRecords";

const emptyResponse = (): UniversalSearchResponse => ({
  results: [],
  total: 0,
  counts: {},
  interpretation: [],
  related: new Set(),
});

/** Opt-in local text retrieval. Financial predicates remain in structured search. */
export function useSemanticSearch(
  query: string,
  documents: SearchDocument[],
  enabled = true,
  scope: SearchScope = "all",
) {
  const parsed = parseSemanticQuery(query);
  const isSemantic = parsed !== null;
  const [state, setState] = useState<{
    query: string;
    documents: SearchDocument[];
    response: UniversalSearchResponse;
    busy: boolean;
    status: string;
    error?: string;
  }>({ query: "", documents: [], response: emptyResponse(), busy: false, status: "" });
  const request = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const invalidate = useCallback(() => {
    generation.current++;
    request.current?.abort();
    request.current = null;
  }, []);
  const current =
    state.query === query && state.documents === documents
      ? state
      : { query, documents, response: emptyResponse(), busy: false, status: "" };
  const options = useRef({ query, documents, parsed, enabled });
  options.current = { query, documents, parsed, enabled };

  function cancel() {
    invalidate();
    setState({
      query,
      documents,
      response: emptyResponse(),
      busy: false,
      status: "Similar-text search canceled.",
    });
  }
  async function start() {
    const snapshot = options.current;
    if (!snapshot.enabled || !snapshot.parsed) return;
    generation.current++;
    request.current?.abort();
    const revision = generation.current;
    const controller = new AbortController();
    request.current = controller;
    if (snapshot.parsed.error || !snapshot.parsed.text) {
      setState({
        query: snapshot.query,
        documents: snapshot.documents,
        response: emptyResponse(),
        busy: false,
        status: "",
        error: snapshot.parsed.error ?? "Enter a phrase to find similar text.",
      });
      return;
    }
    setState({
      query: snapshot.query,
      documents: snapshot.documents,
      response: emptyResponse(),
      busy: true,
      status: "Preparing similar-text search…",
    });
    try {
      const ranked = await rankSemanticDocuments(
        snapshot.parsed.text,
        snapshot.documents,
        controller.signal,
        (status) => {
          if (revision === generation.current && !controller.signal.aborted)
            setState((previous) => ({ ...previous, status }));
        },
      );
      if (revision !== generation.current || controller.signal.aborted) return;
      const hits = ranked.slice(0, 20);
      const counts: UniversalSearchResponse["counts"] = {};
      hits.forEach((hit) => {
        counts[hit.document.kind] = (counts[hit.document.kind] ?? 0) + 1;
      });
      setState({
        query: snapshot.query,
        documents: snapshot.documents,
        busy: false,
        status: "Ranked similar text",
        response: {
          results: hits,
          total: hits.length,
          counts,
          interpretation: ["Top 20 similar descriptions; ranked by relevance"],
          related: new Set(),
        },
      });
    } catch {
      if (revision === generation.current && !controller.signal.aborted)
        setState({
          query: snapshot.query,
          documents: snapshot.documents,
          response: emptyResponse(),
          busy: false,
          status: "",
          error: "Similar-text search could not load. Retry or search these words.",
        });
    } finally {
      if (revision === generation.current) request.current = null;
    }
  }
  const startRef = useRef(start);
  startRef.current = start;
  useEffect(() => {
    invalidate();
    const timer =
      enabled && isSemantic ? window.setTimeout(() => void startRef.current(), 450) : undefined;
    return () => {
      window.clearTimeout(timer);
      invalidate();
    };
  }, [query, documents, enabled, isSemantic, invalidate]);
  const results = current.response.results.filter(
    (hit) => scope === "all" || hit.document.kind === scope,
  );
  return {
    isSemantic,
    response: { ...current.response, results, total: results.length },
    busy: current.busy,
    status: current.status,
    error: current.error,
    start,
    cancel,
  };
}
