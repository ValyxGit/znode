import type { Customer } from "./customers";

export type RuleOperator =
  | "EQUALS"
  | "NOT_EQUALS"
  | "CONTAINS"
  | "GREATER_THAN"
  | "LESS_THAN"
  | "IN"
  | "NOT_IN";
export type LogicOperator = "AND" | "OR";

export interface SegmentRule {
  id: string;
  field: string;
  operator: RuleOperator;
  value: string;
}

export interface Segment {
  id: string;
  name: string;
  description?: string;
  rules: SegmentRule[];
  logic: LogicOperator;
  customerIds?: string[];
  customerCount: number;
  color: string;
  createdAt: string;
}

const customerFieldByRule: Record<string, "buyerId" | "city" | "state" | "country"> = {
  "Buyer ID": "buyerId",
  City: "city",
  State: "state",
  Country: "country",
};

type SegmentMembership = Pick<Segment, "rules" | "logic" | "customerIds">;

export function sameSegmentRules(a: SegmentMembership, b: SegmentMembership): boolean {
  return (
    a.logic === b.logic &&
    a.rules.length === b.rules.length &&
    a.rules.every(({ field, operator, value }, index) => {
      const other = b.rules[index];
      return field === other.field && operator === other.operator && value === other.value;
    })
  );
}

function customerRule(rule: SegmentRule): ((customer: Customer) => boolean) | undefined {
  if (!Object.hasOwn(customerFieldByRule, rule.field)) return;
  const field = customerFieldByRule[rule.field];
  const value = rule.value.trim().toLowerCase();
  if (!value) return;
  const values = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  let matches: (actual: string) => boolean;
  switch (rule.operator) {
    case "EQUALS":
      matches = (actual) => actual === value;
      break;
    case "NOT_EQUALS":
      matches = (actual) => actual !== value;
      break;
    case "CONTAINS":
      matches = (actual) => actual.includes(value);
      break;
    case "IN":
    case "NOT_IN":
      if (!values.length) return;
      matches = (actual) => values.includes(actual) === (rule.operator === "IN");
      break;
    default:
      return;
  }
  return (customer) => {
    const actual = customer[field]?.trim().toLowerCase();
    return Boolean(actual && matches(actual));
  };
}

export function resolveSegmentCustomers(
  segment: SegmentMembership,
  customers: readonly Customer[],
): Customer[] | undefined {
  if (segment.customerIds) {
    const ids = new Set(segment.customerIds);
    return customers.filter(({ id }) => ids.has(id));
  }
  const rules = segment.rules.map(customerRule);
  if (!rules.length || !rules.every((rule) => rule !== undefined)) return;
  return customers.filter((customer) =>
    segment.logic === "OR"
      ? rules.some((matches) => matches(customer))
      : rules.every((matches) => matches(customer)),
  );
}
