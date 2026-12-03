import type { SearchDocument, SearchKind } from "../engine";
import {
  compareQueryDecimals,
  queryFieldType,
  type UniversalPredicate,
  type UniversalQueryPlan,
} from "../query";

type QueryDocument = SearchDocument & {
  fields?: Record<string, string | number | boolean | null | undefined>;
  relations?: Partial<Record<SearchKind, string[]>>;
};
type Truth = boolean | undefined;
const fold = (value: string) =>
  value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();
const tokenNameMatch = (actual: string, wanted: string) => {
  const tokens = fold(actual).match(/[\p{L}\p{N}]+/gu) ?? [];
  const query = fold(wanted).match(/[\p{L}\p{N}]+/gu) ?? [];
  return (
    query.length > 0 &&
    tokens.some((_, index) => query.every((token, offset) => tokens[index + offset] === token))
  );
};

function fieldValue(document: QueryDocument, field: string) {
  const aliases: Record<string, string | number | undefined> = {
    name: document.title,
    number: document.title,
    reference: document.title,
    status: document.status,
    currency: document.currency,
    total: document.amount,
    date: document.date,
  };
  const qualifiedField = `${document.kind.replaceAll("-", "_")}.${field}`;
  return document.fields && Object.prototype.hasOwnProperty.call(document.fields, qualifiedField)
    ? document.fields[qualifiedField]
    : document.fields && Object.prototype.hasOwnProperty.call(document.fields, field)
      ? document.fields[field]
      : aliases[field];
}

function testPredicate(
  node: UniversalPredicate,
  assignment: Map<SearchKind, QueryDocument | undefined>,
): Truth {
  if (node.type === "not") {
    const result = testPredicate(node.child, assignment);
    return result === undefined ? undefined : !result;
  }
  if (node.type === "and" || node.type === "or") {
    const values = node.children.map((child) => testPredicate(child, assignment));
    if (node.type === "and")
      return values.includes(false) ? false : values.includes(undefined) ? undefined : true;
    return values.includes(true) ? true : values.includes(undefined) ? undefined : false;
  }
  const document = assignment.get(node.kind);
  if (!document) return undefined;
  const value = fieldValue(document, node.field);
  if (value === null || value === undefined || value === "") return undefined;
  const type = queryFieldType(node.kind, node.field);
  let compared: number | undefined;
  if (type === "money") compared = compareQueryDecimals(String(value), node.value);
  else if (type === "date") {
    // Adapters supply canonical calendar dates; never guess locale-formatted dates here.
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(String(value)) ||
      !Number.isFinite(Date.parse(String(value))) ||
      new Date(String(value)).toISOString().slice(0, 10) !== String(value)
    )
      return undefined;
    compared = String(value) === node.value ? 0 : String(value) < node.value ? -1 : 1;
  } else if (type === "text" || type === "boolean") {
    const matches =
      node.field === "name"
        ? tokenNameMatch(String(value), node.value) ||
          fold(String(fieldValue(document, "buyer_id") ?? "")) === fold(node.value)
        : fold(String(value)) === fold(node.value);
    compared = matches ? 0 : 1;
  }
  if (compared === undefined) return undefined;
  switch (node.operator) {
    case "eq":
      return compared === 0;
    case "gt":
      return compared > 0;
    case "gte":
      return compared >= 0;
    case "lt":
      return compared < 0;
    case "lte":
      return compared <= 0;
  }
}

function predicateKinds(node: UniversalPredicate | undefined): SearchKind[] {
  if (!node) return [];
  if (node.type === "predicate") return [node.kind];
  if (node.type === "not") return predicateKinds(node.child);
  return [...new Set(node.children.flatMap(predicateKinds))];
}

/** Evaluate constraints and projection only. Keyword scoring remains the legacy engine's job. */
export function evaluateUniversalQuery(
  plan: UniversalQueryPlan,
  documents: SearchDocument[],
): { eligibleIds: string[]; relatedIds: string[]; interpretation?: string[]; error?: string } {
  const eligible = new Set<string>();
  const related = new Set<string>();
  const byId = new Map(documents.map((document) => [document.id, document as QueryDocument]));
  const adjacency = new Map<string, Map<string, QueryDocument>>();
  const connect = (from: string, to: QueryDocument) => {
    const neighbours = adjacency.get(from) ?? new Map<string, QueryDocument>();
    neighbours.set(to.id, to);
    adjacency.set(from, neighbours);
  };
  for (const document of byId.values()) {
    for (const ids of Object.values(document.relations ?? {})) {
      for (const id of ids ?? []) {
        const linked = byId.get(id);
        if (linked) {
          connect(document.id, linked);
          connect(linked.id, document);
        }
      }
    }
  }
  const kinds = predicateKinds(plan.predicate);
  const negatedKinds = (node: UniversalPredicate): SearchKind[] => {
    if (node.type === "predicate") return [];
    if (node.type === "not") return predicateKinds(node.child);
    return node.children.flatMap(negatedKinds);
  };
  const negativeKinds = plan.predicate ? negatedKinds(plan.predicate) : [];
  if (
    negativeKinds.length &&
    (plan.returnKind ? negativeKinds.some((kind) => kind !== plan.returnKind) : kinds.length > 1)
  ) {
    return {
      eligibleIds: [],
      relatedIds: [],
      error:
        "Absence conditions across related entities are not supported. Use a positive related-record condition instead.",
    };
  }
  const valid = (node: UniversalPredicate): boolean => {
    if (node.type === "predicate") {
      const type = queryFieldType(node.kind, node.field);
      if (!type || !["eq", "gt", "gte", "lt", "lte"].includes(node.operator)) return false;
      if ((type === "text" || type === "boolean") && node.operator !== "eq") return false;
      if (type === "money" && compareQueryDecimals(node.value, "0") === undefined) return false;
      if (type === "boolean" && !["true", "false"].includes(node.value.toLowerCase())) return false;
      return true;
    }
    return node.type === "not"
      ? valid(node.child)
      : node.children.length > 0 && node.children.every(valid);
  };
  if (plan.predicate && !valid(plan.predicate))
    return {
      eligibleIds: [],
      relatedIds: [],
      error: "This query contains an unsupported condition.",
    };
  const inferredCurrencies = new Set<string>();
  const checkMoney = (
    node: UniversalPredicate,
    inherited: Set<SearchKind>,
    negated = false,
  ): string | undefined => {
    if (node.type === "predicate") {
      if (
        queryFieldType(node.kind, node.field) !== "money" ||
        inherited.has(node.kind) ||
        compareQueryDecimals(node.value, "0") === 0
      )
        return undefined;
      const source = documents.filter((document) => document.kind === node.kind);
      if (!source.length) return undefined;
      const currencies = new Set(
        source.map((document) =>
          String(fieldValue(document as QueryDocument, "currency") ?? "").toUpperCase(),
        ),
      );
      if (currencies.size !== 1 || !/^[A-Z]{3}$/.test([...currencies][0]))
        return `Specify ${node.kind.replaceAll("-", "_")}.currency for this amount; loaded records have mixed or unknown currencies.`;
      inferredCurrencies.add(`Amounts in ${[...currencies][0]}`);
      return undefined;
    }
    if (node.type === "not") return checkMoney(node.child, inherited, true);
    const available = new Set(inherited);
    if (node.type === "and" && !negated) {
      for (const child of node.children)
        if (child.type === "predicate" && child.field === "currency" && child.operator === "eq")
          available.add(child.kind);
    }
    for (const child of node.children) {
      const error = checkMoney(child, available, negated);
      if (error) return error;
    }
    return undefined;
  };
  const moneyError = plan.predicate && checkMoney(plan.predicate, new Set());
  if (moneyError) return { eligibleIds: [], relatedIds: [], error: moneyError };
  for (const raw of documents) {
    const root = raw as QueryDocument;
    if (
      root.kind === "page" ||
      root.kind === "action" ||
      (plan.returnKind && root.kind !== plan.returnKind)
    )
      continue;
    if (!plan.returnKind && negativeKinds.length && !negativeKinds.includes(root.kind)) continue;
    // Direct and reverse links are precomputed once, and remain strictly ID based.
    const neighbours = adjacency.get(root.id) ?? new Map<string, QueryDocument>();
    const assignment = new Map<SearchKind, QueryDocument | undefined>([[root.kind, root]]);
    let attempts = 0;
    let tooComplex = false;
    const visit = (index: number): boolean => {
      if (index === kinds.length) {
        if (++attempts > 10_000) {
          tooComplex = true;
          return false;
        }
        return !plan.predicate || testPredicate(plan.predicate, assignment) === true;
      }
      const kind = kinds[index];
      if (kind === root.kind) return visit(index + 1);
      const candidates = [...neighbours.values()].filter((document) => document.kind === kind);
      for (const candidate of candidates.length ? candidates : [undefined]) {
        assignment.set(kind, candidate);
        if (visit(index + 1)) return true;
      }
      return false;
    };
    if (visit(0)) {
      eligible.add(root.id);
      for (const document of assignment.values())
        if (document && document.id !== root.id) related.add(document.id);
    }
    if (tooComplex)
      return {
        eligibleIds: [],
        relatedIds: [],
        error: "This relationship query is too broad. Add an entity or customer condition.",
      };
  }
  return {
    eligibleIds: [...eligible],
    relatedIds: [...related],
    interpretation: [...inferredCurrencies],
  };
}
