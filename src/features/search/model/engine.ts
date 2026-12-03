import type { AttachmentDescriptor } from "@/types/attachments";

export type SearchKind =
  | "customer"
  | "invoice"
  | "contract"
  | "credit-note"
  | "debit-note"
  | "receipt"
  | "product"
  | "billing-report"
  | "payment"
  | "bank-transaction"
  | "fee"
  | "communication"
  | "page"
  | "action";
export type SearchScope = SearchKind | "all";

export const SEARCH_KIND_LABELS: Record<SearchKind, string> = {
  customer: "Customers",
  invoice: "Invoices",
  contract: "Contracts",
  "credit-note": "Credit notes",
  "debit-note": "Debit notes",
  receipt: "Receipts",
  product: "Products",
  "billing-report": "Billing reports",
  payment: "Payments",
  "bank-transaction": "Bank transactions",
  fee: "Fees",
  communication: "Activity",
  page: "Pages",
  action: "Actions",
};

export interface SearchDocument {
  id: string;
  recordId: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  identifiers: string[];
  keywords: string[];
  status?: string;
  customer?: string;
  currency?: string;
  amount?: number;
  date?: string;
  attachments?: AttachmentDescriptor[];
  fields?: Record<string, string | number | boolean | null | undefined>;
  relations?: Partial<Record<SearchKind, string[]>>;
}
export interface SearchHit {
  document: SearchDocument;
  score: number;
  fuzzy: boolean;
  matchedField?: string;
  matchedText?: string;
  supportingReferences?: string[];
}
export interface SearchResponse {
  results: SearchHit[];
  total: number;
  counts: Partial<Record<SearchKind, number>>;
  error?: string;
}
interface Term {
  value: string;
  phrase: boolean;
}
interface ParsedQuery {
  terms: Term[];
  filters: Partial<Record<"type" | "status" | "customer" | "currency", string[]>>;
  filterRanges: { key: string; start: number; end: number }[];
  error?: string;
}
const normalize = (value: string) =>
  value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
const compact = (value: string) => value.replace(/[^\p{L}\p{N}]/gu, "");
const words = (value: string) => value.match(/[\p{L}\p{N}]+/gu) ?? [];
const kindAliases = new Map<string, SearchKind>(
  Object.entries(SEARCH_KIND_LABELS).flatMap(([kind, label]) => [
    [compact(kind), kind as SearchKind],
    [compact(normalize(label)), kind as SearchKind],
  ]),
);

function parseQuery(query: string): ParsedQuery {
  const parsed: ParsedQuery = { terms: [], filters: {}, filterRanges: [] };
  const fail = (error: string) => ({ ...parsed, error });
  if (query.length > 512) return fail("Keep your search under 512 characters.");
  let position = 0;
  while (position < query.length) {
    if (/\s/.test(query[position])) {
      position++;
      continue;
    }
    const start = position;
    let key: string | undefined;
    const operator = query.slice(position).match(/^([^\s":]+):/);
    if (operator) {
      key = operator[1].toLowerCase();
      position += operator[0].length;
    }
    let value = "";
    const phrase = query[position] === '"';
    if (phrase) {
      const quoted = query.slice(position).match(/^"(?:[^"\\]|\\.)*"/);
      if (!quoted) return fail("Close the quotation mark to search an exact phrase.");
      try {
        value = JSON.parse(quoted[0]) as string;
      } catch {
        return fail("Use valid escaping inside the quoted phrase.");
      }
      position += quoted[0].length;
      if (position < query.length && !/\s/.test(query[position]))
        return fail("Add a space after the quoted phrase.");
    } else {
      const start = position;
      while (position < query.length && !/\s/.test(query[position])) position++;
      value = query.slice(start, position);
      if (value.includes('"')) return fail("Put quotation marks around the whole phrase.");
    }
    value = normalize(value);
    if (!value)
      return fail(key ? `Add a value after ${key}:` : "Enter text inside the quotation marks.");
    if (key) {
      if (key !== "type" && key !== "status" && key !== "customer" && key !== "currency") {
        return fail(`Unknown filter “${key}”. Use type:, status:, customer: or currency:.`);
      }
      if (key === "type") {
        const kind = kindAliases.get(compact(value));
        if (!kind) return fail(`Unknown type “${value}”. Try type:invoice or type:customer.`);
        value = kind;
      }
      if (key === "currency" && !/^[a-z]{3}$/.test(value))
        return fail("Use a three-letter currency code, such as currency:INR.");
      (parsed.filters[key] ??= []).push(value);
      parsed.filterRanges.push({ key, start, end: position });
    } else parsed.terms.push({ value, phrase });
  }
  return parsed;
}

/** Explicit type filters override page defaults; quoted text is never interpreted as a filter. */
export function getSearchQueryScope(query: string): SearchKind | undefined {
  const parsed = parseQuery(query);
  return parsed.error ? undefined : (parsed.filters.type?.[0] as SearchKind | undefined);
}

/** Scope controls replace typed filters without changing quoted names or other query text. */
export function removeSearchFilters(query: string, keys: string[]): string {
  const parsed = parseQuery(query);
  if (parsed.error) return query;
  let result = query;
  for (const range of [...parsed.filterRanges].reverse()) {
    if (keys.includes(range.key)) result = result.slice(0, range.start) + result.slice(range.end);
  }
  return result.trim();
}

// Linear-time bounded edit distance: substitution, insertion, deletion, or one adjacent transposition.
function oneEditApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === Math.min(a.length, b.length)) return true;
  if (a.length === b.length) {
    return (
      a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
    );
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

interface IndexedField {
  name: string;
  raw: string;
  value: string;
  tokens: string[];
  weight: number;
  fuzzy: boolean;
}
interface IndexedDocument {
  document: SearchDocument;
  identifiers: string[];
  fields: IndexedField[];
  title: string;
  status: string;
  customer: string;
  currency: string;
}
function indexDocument(document: SearchDocument): IndexedDocument {
  const field = (name: string, value: string, weight: number, fuzzy = false): IndexedField => {
    const normalized = normalize(value);
    return { name, raw: value, value: normalized, tokens: words(normalized), weight, fuzzy };
  };
  return {
    document,
    identifiers: document.identifiers.map((id) => compact(normalize(id))).filter(Boolean),
    title: normalize(document.title),
    status: normalize(document.status ?? ""),
    customer: normalize(document.customer ?? ""),
    currency: normalize(document.currency ?? ""),
    fields: [
      field("title", document.title, 100, true),
      field("customer", document.customer ?? "", 80, true),
      field("subtitle", document.subtitle, 40),
      ...document.identifiers.map((id) => field("identifier", id, 70)),
      ...document.keywords.map((keyword) => field("keyword", keyword, 20, true)),
      field("status", document.status ?? "", 15),
      field("currency", document.currency ?? "", 15),
    ],
  };
}

function matchTerm(
  entry: IndexedDocument,
  term: Term,
): { score: number; field: string; fuzzy: boolean; text?: string } | undefined {
  const id = compact(term.value);
  if (!term.phrase && id && entry.identifiers.some((value) => value === id))
    return { score: 500, field: "identifier", fuzzy: false };
  if (!term.phrase && id && entry.identifiers.some((value) => value.startsWith(id)))
    return { score: 400, field: "identifier", fuzzy: false };
  let best: { score: number; field: string; fuzzy: boolean; text?: string } | undefined;
  for (const field of entry.fields) {
    let score = 0;
    if (field.value === term.value) score = field.weight + 60;
    else if (term.phrase ? field.value.includes(term.value) : field.tokens.includes(term.value))
      score = field.weight + 40;
    else if (!term.phrase && field.tokens.some((token) => token.startsWith(term.value)))
      score = field.weight + 20;
    else if (!term.phrase && field.value.includes(term.value)) score = field.weight;
    if (score && (!best || score > best.score))
      best = { score, field: field.name, text: field.raw, fuzzy: false };
  }
  if (best || term.phrase || !/^[a-z]{4,}$/.test(term.value)) return best;
  for (const field of entry.fields) {
    if (
      field.fuzzy &&
      field.tokens.some((token) => /^[a-z]{4,}$/.test(token) && oneEditApart(term.value, token))
    ) {
      return { score: 1, field: field.name, text: field.raw, fuzzy: true };
    }
  }
}

export function createSearchIndex(documents: SearchDocument[]) {
  // Keep one entry per stable key. Rebuilding from live collections propagates edits/deletions.
  const entries = [...new Map(documents.map((document) => [document.id, document])).values()].map(
    indexDocument,
  );
  return {
    search(
      query: string,
      options: { kind?: SearchScope; status?: string; limit?: number } = {},
    ): SearchResponse {
      const parsed = parseQuery(query);
      if (parsed.error) return { results: [], total: 0, counts: {}, error: parsed.error };
      const counts: SearchResponse["counts"] = {};
      const hits: SearchHit[] = [];
      const whole = parsed.terms.map((term) => term.value).join(" ");
      const wholeId = compact(whole);
      const status = normalize(options.status ?? "");
      for (const entry of entries) {
        const { document } = entry;
        if (status && entry.status !== status) continue;
        if (
          parsed.filters.type?.some((value) => value !== document.kind) ||
          parsed.filters.status?.some((value) => value !== entry.status) ||
          parsed.filters.currency?.some((value) => value !== entry.currency) ||
          parsed.filters.customer?.some((value) => !entry.customer.includes(value))
        )
          continue;
        let score = document.kind === "page" || document.kind === "action" ? 0 : 2000;
        let fuzzy = false;
        let matchedField: string | undefined;
        let matchedText: string | undefined;
        let matches = true;
        for (const term of parsed.terms) {
          const match = matchTerm(entry, term);
          if (!match) {
            matches = false;
            break;
          }
          score += match.score;
          fuzzy ||= match.fuzzy;
          matchedField ??= match.field;
          if (
            match.text &&
            ![document.title, document.subtitle].some((text) =>
              normalize(text).includes(normalize(match.text!)),
            )
          )
            matchedText ??= match.text;
        }
        if (!matches) continue;
        // Large rank tiers preserve financial identity regardless of token count or recency.
        if (wholeId && entry.identifiers.includes(wholeId)) score += 1_000_000;
        else if (
          wholeId &&
          !parsed.terms.some((term) => term.phrase) &&
          entry.identifiers.some((id) => id.startsWith(wholeId))
        )
          score += 900_000;
        else if (whole && entry.title === whole) score += 800_000;
        if (fuzzy) score -= 100_000;
        counts[document.kind] = (counts[document.kind] ?? 0) + 1;
        if (!options.kind || options.kind === "all" || options.kind === document.kind)
          hits.push({ document, score, fuzzy, matchedField, matchedText });
      }
      hits.sort(
        (a, b) =>
          b.score - a.score ||
          (a.document.title < b.document.title
            ? -1
            : a.document.title > b.document.title
              ? 1
              : 0) ||
          (a.document.id < b.document.id ? -1 : a.document.id > b.document.id ? 1 : 0),
      );
      const limit = Number.isFinite(options.limit) ? Math.max(0, Math.floor(options.limit!)) : 30;
      return { results: hits.slice(0, limit), total: hits.length, counts };
    },
  };
}

export function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const parsed = parseQuery(query);
  if (parsed.error) return [{ text, match: false }];
  const needles = [...parsed.terms.map((term) => term.value), ...(parsed.filters.customer ?? [])];
  const normalized: string[] = [];
  const offsets: { start: number; end: number }[] = [];
  let offset = 0;
  for (const character of text) {
    const value = character.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
    for (let i = 0; i < value.length; i++) {
      normalized.push(value[i]);
      offsets.push({ start: offset, end: offset + character.length });
    }
    offset += character.length;
  }
  const searchable = normalized.join("");
  const marked = new Array<boolean>(text.length).fill(false);
  for (const needle of needles) {
    let start = searchable.indexOf(needle);
    while (needle && start !== -1) {
      marked.fill(true, offsets[start].start, offsets[start + needle.length - 1].end);
      start = searchable.indexOf(needle, start + 1);
    }
  }
  const parts: { text: string; match: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const previous = parts[parts.length - 1];
    if (previous?.match === marked[i]) previous.text += text[i];
    else parts.push({ text: text[i], match: marked[i] });
  }
  return parts.length ? parts : [{ text, match: false }];
}
