import type { SearchKind } from "../engine";

export interface SearchClarification {
  question: string;
  answer: string;
}

export type UniversalPredicate =
  | {
      type: "predicate";
      kind: SearchKind;
      field: string;
      operator: "eq" | "gt" | "gte" | "lt" | "lte";
      value: string;
    }
  | { type: "and"; children: UniversalPredicate[] }
  | { type: "or"; children: UniversalPredicate[] }
  | { type: "not"; child: UniversalPredicate };

export interface UniversalQueryPlan {
  textTerms: string[];
  /** Original lexical clauses, including quote syntax; passed unchanged to keyword search. */
  textQuery?: string;
  returnKind?: SearchKind;
  predicate?: UniversalPredicate;
  interpretation: string[];
}

export const queryKinds: Record<string, SearchKind> = Object.assign(
  Object.create(null),
  Object.fromEntries(
    [
      "customer",
      "invoice",
      "contract",
      "credit-note",
      "debit-note",
      "receipt",
      "product",
      "billing-report",
      "payment",
      "bank-transaction",
      "fee",
      "communication",
    ].flatMap((kind) => [
      [kind, kind],
      [`${kind}s`, kind],
      [kind.replaceAll("-", "_"), kind],
      [`${kind.replaceAll("-", "_")}s`, kind],
    ]),
  ),
) as Record<string, SearchKind>;
queryKinds.bill_report = "billing-report";
queryKinds.bill_reports = "billing-report";

export type QueryFieldType = "text" | "money" | "date" | "boolean";
/** Canonical local-adapter fields. Providers must emit only these allowlisted fields. */
export const UNIVERSAL_QUERY_FIELDS: Partial<Record<SearchKind, Record<string, QueryFieldType>>> = {
  customer: {
    name: "text",
    buyer_id: "text",
    status: "text",
    currency: "text",
    outstanding: "money",
  },
  invoice: {
    number: "text",
    buyer_id: "text",
    status: "text",
    currency: "text",
    total: "money",
    outstanding: "money",
    paid: "money",
    date: "date",
    due_date: "date",
    written_off: "boolean",
  },
  contract: {
    number: "text",
    buyer_id: "text",
    status: "text",
    currency: "text",
    start_date: "date",
    end_date: "date",
    auto_renew: "boolean",
  },
  "credit-note": {
    number: "text",
    buyer_id: "text",
    status: "text",
    currency: "text",
    total: "money",
    date: "date",
  },
  "debit-note": {
    number: "text",
    buyer_id: "text",
    status: "text",
    currency: "text",
    total: "money",
    outstanding: "money",
    date: "date",
    due_date: "date",
  },
  receipt: { reference: "text", status: "text", currency: "text", total: "money", date: "date" },
  product: { name: "text", status: "text", currency: "text" },
  "billing-report": {
    number: "text",
    buyer_id: "text",
    status: "text",
    currency: "text",
    total: "money",
    generated_date: "date",
    start_date: "date",
    end_date: "date",
  },
  "bank-transaction": {
    narration: "text",
    category: "text",
    currency: "text",
    total: "money",
    date: "date",
    is_credit: "boolean",
  },
  fee: { name: "text", status: "text", currency: "text", product_id: "text" },
  payment: {
    reference: "text",
    status: "text",
    currency: "text",
    total: "money",
    date: "date",
    settled_date: "date",
  },
  communication: { subject: "text", type: "text", sender: "text", date: "date" },
};

export function canonicalQueryField(kind: SearchKind, field: string): string {
  if (String(kind) === "billing-report")
    return (
      (
        {
          period_start: "start_date",
          period_end: "end_date",
          generated_at: "generated_date",
        } as Record<string, string>
      )[field] ?? field
    );
  return field;
}

export function queryFieldType(kind: SearchKind, field: string): QueryFieldType | undefined {
  const fields = UNIVERSAL_QUERY_FIELDS[kind];
  const key = canonicalQueryField(kind, field);
  return fields && Object.prototype.hasOwnProperty.call(fields, key) ? fields[key] : undefined;
}

/** Compare decimal strings exactly, without converting them to floating point. */
export function compareQueryDecimals(a: string, b: string): number | undefined {
  const parse = (value: string) => {
    const match = value.match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
    if (!match) return undefined;
    const integer = match[2].replace(/^0+(?=\d)/, "");
    const fraction = (match[3] ?? "").replace(/0+$/, "");
    return { negative: match[1] === "-" && !(integer === "0" && !fraction), integer, fraction };
  };
  const x = parse(a),
    y = parse(b);
  if (!x || !y) return undefined;
  if (x.negative !== y.negative) return x.negative ? -1 : 1;
  const length = Math.max(x.fraction.length, y.fraction.length);
  const left = x.integer + x.fraction.padEnd(length, "0");
  const right = y.integer + y.fraction.padEnd(length, "0");
  const result =
    x.integer.length !== y.integer.length
      ? Math.sign(x.integer.length - y.integer.length)
      : left === right
        ? 0
        : left < right
          ? -1
          : 1;
  return x.negative ? -result : result;
}
