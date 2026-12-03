import { SEARCH_KIND_LABELS, type SearchKind } from "../engine";
import type { UniversalPredicate } from "../query";
import { parseUniversalQuery } from "../queryParser";

const fields: Record<string, string> = {
  outstanding: "Outstanding balance",
  total: "Total amount",
  paid: "Paid amount",
  date: "Date",
  due_date: "Due date",
  start_date: "Start date",
  end_date: "End date",
  generated_date: "Generated date",
  buyer_id: "Buyer ID",
  auto_renew: "Auto renewal",
  written_off: "Written off",
  is_credit: "Credit transaction",
  product_id: "Product ID",
};
const operators = {
  eq: "is",
  gt: "greater than",
  gte: "at least",
  lt: "less than",
  lte: "at most",
};
const title = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");

/** Describe the parsed predicate tree without dropping OR, NOT, or linked-entity constraints. */
export function describeSearchConditions(query: string, fallbackKind?: SearchKind) {
  const { plan } = parseUniversalQuery(query, fallbackKind);
  if (!plan?.predicate) return null;
  const linked = new Set<SearchKind>();
  const describe = (node: UniversalPredicate): string => {
    if (node.type === "not") return `Not (${describe(node.child)})`;
    if (node.type === "and" || node.type === "or")
      return `(${node.children.map(describe).join(node.type === "and" ? " AND " : " OR ")})`;
    if (plan.returnKind && node.kind !== plan.returnKind) linked.add(node.kind);
    if (node.field === "status" && node.operator === "eq" && node.kind !== plan.returnKind)
      return `${title(node.value)} ${SEARCH_KIND_LABELS[node.kind].toLowerCase()}`;
    const entity = node.kind !== plan.returnKind ? `${SEARCH_KIND_LABELS[node.kind]}: ` : "";
    const label = fields[node.field] ?? title(node.field);
    const value = node.field === "status" ? title(node.value) : node.value;
    return `${entity}${label} ${node.field === "name" && node.operator === "eq" ? "matches" : operators[node.operator]} ${value}`;
  };
  const nodes = plan.predicate.type === "and" ? plan.predicate.children : [plan.predicate];
  const conditions = nodes.map(describe);
  if (plan.textTerms.length)
    conditions.push(`Matching words: ${plan.textQuery ?? plan.textTerms.join(" ")}`);
  return {
    heading: plan.returnKind
      ? `Showing ${SEARCH_KIND_LABELS[plan.returnKind].toLowerCase()} with:`
      : "Matching records with:",
    conditions,
    relationship: linked.size
      ? `${SEARCH_KIND_LABELS[plan.returnKind!]} are matched through their linked ${[...linked].map((kind) => SEARCH_KIND_LABELS[kind].toLowerCase()).join(" and ")}.`
      : undefined,
  };
}
