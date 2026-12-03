import {
  createSearchIndex,
  type SearchDocument,
  type SearchHit,
  type SearchResponse,
  type SearchScope,
} from "../engine";
import { parseUniversalQuery } from "../queryParser";
import { evaluateUniversalQuery } from "../queryEvaluator";

export interface UniversalSearchResponse extends SearchResponse {
  interpretation: string[];
  related: Set<string>;
}

/** Escape each word so explicit keyword recovery never executes SHOW or filter syntax. */
export function quoteSearchWords(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => JSON.stringify(word))
    .join(" ");
}

export function searchRecords(
  documents: SearchDocument[],
  query: string,
  scope: SearchScope = "all",
  limit = 30,
): UniversalSearchResponse {
  const parsed = parseUniversalQuery(
    query,
    scope === "all" || scope === "page" || scope === "action" ? undefined : scope,
  );
  const empty = {
    results: [],
    total: 0,
    counts: {},
    interpretation: [],
    related: new Set<string>(),
  };
  if (!parsed.plan) return { ...empty, error: parsed.error };
  const plan = parsed.plan;
  const constraints = evaluateUniversalQuery(plan, documents);
  if (constraints.error)
    return { ...empty, interpretation: plan.interpretation, error: constraints.error };
  const eligible = new Set(constraints.eligibleIds);
  const candidates = documents.filter((document) => eligible.has(document.id));
  const text =
    plan.textQuery ??
    plan.textTerms.map((term) => (/\s/.test(term) ? JSON.stringify(term) : term)).join(" ");
  const direct = createSearchIndex(candidates).search(text, { limit: candidates.length });
  const hits: SearchHit[] = [...direct.results];
  const related = new Set<string>();
  // Exact/text matches may expose their directly linked records, never approximate name joins.
  if (!plan.predicate && !plan.returnKind && text) {
    const byId = new Map(documents.map((document) => [document.id, document]));
    const seen = new Set(hits.map((hit) => hit.document.id));
    for (const hit of direct.results) {
      for (const ids of Object.values(hit.document.relations ?? {})) {
        for (const id of ids ?? []) {
          const record = byId.get(id);
          if (!record || seen.has(id)) continue;
          seen.add(id);
          related.add(id);
          hits.push({
            document: record,
            score: hit.score - 2_000_000,
            fuzzy: false,
            matchedText: `Related to ${hit.document.title}`,
          });
        }
      }
    }
  }
  const counts: SearchResponse["counts"] = {};
  for (const hit of hits) counts[hit.document.kind] = (counts[hit.document.kind] ?? 0) + 1;
  const projection = plan.returnKind ?? scope;
  const selected = hits.filter((hit) => projection === "all" || hit.document.kind === projection);
  return {
    results: selected.slice(0, limit),
    total: selected.length,
    counts,
    interpretation: [...plan.interpretation, ...(constraints.interpretation ?? [])],
    related,
  };
}

/** Routing is explicit for syntax/identifiers; only complete questions invoke interpretation. */
export function needsSearchInterpretation(query: string): boolean {
  if (/[:]|^(SHOW\s+\S+\s+WHERE\b)/i.test(query)) return false;
  return (
    /^(?:large|big|high[- ]value) invoices$/i.test(query.trim()) ||
    /\b(?:struggling|difficulty)\b.*\b(?:pay|paying|payments?)\b/i.test(query) ||
    /^(?:show|find|which|give me|list|how many|how much|what is|how (?:do|can|should)|send|delete|update)\b/i.test(
      query.trim(),
    ) ||
    /\b(?:with|without|over|under|above|below|between|next|last|this month|renewal|significantly|substantially|recent payment|delayed|overdue|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(
      query,
    )
  );
}
