import {
  isTdsIsoDate,
  type TdsLiveMessage,
  type TdsLivePlan,
  type TdsLiveScope,
} from "./tdsLiveContract";
import { tdsDate, tdsPeriod } from "./tdsReconciliation";
import type { TdsWorkflowPlan } from "./workflows";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const monthPattern = new RegExp(`\\b(${months.join("|")})\\b(?:\\s+(\\d{4})\\b)?`, "i");
const isoPattern = /\b\d{4}-\d{2}-\d{2}\b/g;
type Period = Pick<TdsLiveScope, "start" | "end">;
type ComparisonSources = {
  hasStatement: boolean;
  hasDeductions: (scope: TdsLiveScope) => boolean;
  customerName: (key: string) => string;
  workspaceCustomerCount: number;
};

function readPeriod(
  text: string,
): Period | { month: number; year?: number } | "invalid" | undefined {
  const dates = text.match(isoPattern);
  if (dates) {
    const [start, end] = dates;
    if (dates.length !== 2 || !isTdsIsoDate(start) || !isTdsIsoDate(end) || end < start)
      return "invalid";
    return { start, end };
  }
  const namedMonths = [...text.matchAll(new RegExp(monthPattern, "gi"))];
  const [first, last] = namedMonths;
  if (!first) return /\b(?:q[1-4]|quarter|financial year)\b/i.test(text) ? "invalid" : undefined;
  const monthIndex = (name: string) =>
    months.findIndex((month) => month.toLowerCase() === name.toLowerCase());
  const startMonth = monthIndex(first[1]);
  if (!last) return { month: startMonth, year: first[2] ? Number(first[2]) : undefined };
  const endMonth = monthIndex(last[1]);
  const separator = text.slice((first.index ?? 0) + first[0].length, last.index);
  const startYear = Number(first[2] ?? last[2]);
  const endYear = Number(last[2] ?? first[2]);
  if (
    namedMonths.length !== 2 ||
    !/^\s*(?:to|through|[-–—])\s*$/i.test(separator) ||
    startYear < 100 ||
    endYear < 100 ||
    !Number.isFinite(startYear) ||
    !Number.isFinite(endYear)
  )
    return "invalid";
  const start = monthDates(startYear, startMonth).start;
  const end = monthDates(endYear, endMonth).end;
  return start <= end ? { start, end } : "invalid";
}

function monthDates(year: number, month: number): Period {
  return {
    start: new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10),
    end: new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10),
  };
}

function readCustomers(text: string): TdsLiveScope["customers"] | undefined {
  if (/\b(?:all customers|everyone)\b/i.test(text)) return "all";
  const explicit = text.match(/\b(?:reconcile for|only|customers?:)\s+(.+?)\s*\.?$/i);
  const named = explicit?.[1] ?? text.split(/\bfor\s+/i).at(-1);
  if (
    !named ||
    named === text ||
    readPeriod(named) ||
    /\b(?:quarter|year|month|week|date|period|reconciliation)\b/i.test(named)
  )
    return;
  return named
    .split(/\s+and\s+(?:help|draft|show|explain|prepare)\b/i)[0]
    .replace(/[.!?]$/, "")
    .split(/\s*,\s*|\s+and\s+/i)
    .map((name) => name.trim())
    .filter(Boolean);
}

export type TdsBrowserTurn =
  | TdsLivePlan
  | { kind: "customer_scope"; text: string; period: Period }
  | { kind: "comparison_source"; text: string; scope: TdsLiveScope; customerLabel: string }
  | { kind: "deductions_unavailable"; text: string; scope: TdsLiveScope };

function describePeriod({ start, end }: Period) {
  return `${tdsDate(start)} to ${tdsDate(end)}`;
}

export function describeTdsWorkflow({
  customers,
  period,
  followUp,
}: Pick<TdsWorkflowPlan, "customers" | "period" | "followUp">) {
  const customerLabel =
    customers === "all"
      ? "all workspace customers"
      : customers?.length === 1
        ? customers[0]
        : customers?.length
          ? `${customers.length} customers`
          : undefined;
  const target = customerLabel ? ` for ${customerLabel}` : "";
  const dates = period ? ` (${tdsPeriod(period)})` : "";
  const next = followUp
    ? "generate the report and send follow-up emails for short credits"
    : "generate the report";
  return `Reconcile recorded TDS against Form 26AS${target}${dates}, then ${next}.`;
}

export function resolveTdsBrowserTurn({
  messages,
  scope,
  hasComparison,
  awaitingCustomers,
  customerSelection,
  workflowDefaults,
  hasStatement,
  hasDeductions,
  customerName,
  workspaceCustomerCount,
}: {
  messages: TdsLiveMessage[];
  scope: TdsLiveScope | null;
  hasComparison: boolean;
  awaitingCustomers: boolean;
  customerSelection?: TdsLiveScope["customers"];
  workflowDefaults?: { period?: Period; customers?: TdsLiveScope["customers"] };
} & ComparisonSources): TdsBrowserTurn {
  const prompts = messages
    .filter((message) => message.role === "user")
    .map((message) => message.content);
  const last = prompts.at(-1) ?? "";
  const aboutFiles = /\b(?:csv|columns|format|file|files|upload)\b/i;
  if (aboutFiles.test(last) && /^(?:how|what|which|where|help|can you explain)\b/i.test(last)) {
    return {
      kind: "help",
      text: "Use a Form 26AS CSV. If the file is missing required columns, the upload card will list them.",
    };
  }
  if (/\b(?:upload|attach|replace)\b/i.test(last)) {
    if (/\b(?:26as|statement|credits)\b/i.test(last))
      return { kind: "upload", source: "statement" };
    if (/\b(?:recorded|deductions|books)\b/i.test(last))
      return {
        kind: "help",
        text: "I need the recorded Valyx deductions to compare against Form 26AS.",
      };
  }
  const target = last.match(/\bfor\s+(.+?)\s*[.!?]?$/i)?.[1];
  const customer =
    target && !/^(?:all|the (?:short|missing)|this customer)/i.test(target) ? target : undefined;
  if (!/\breconcile\b/i.test(last)) {
    if (/\b(?:draft|email|follow.up)\b/i.test(last)) {
      return {
        kind: "draft",
        customer,
        request: "Could you share the TDS payment challan for the deposit against our PAN?",
      };
    }
    if (/\b(?:evidence|source rows|source records|explain (?:the |this )?difference)\b/i.test(last))
      return { kind: "evidence", customer };
    if (/\b(?:totals|summary|summarize)\b/i.test(last)) return { kind: "totals" };
    if (hasComparison && /\b(?:report|show .*differences)\b/i.test(last))
      return { kind: "report", differencesOnly: /\bdifferences\b/i.test(last) };
  }

  const latestPeriod = customerSelection ? undefined : readPeriod(last);
  const yearPattern = /^\s*(\d{4})\s*\.?$/;
  const yearReply = yearPattern.exec(last);
  const latestCustomers =
    customerSelection ??
    readCustomers(last) ??
    (awaitingCustomers &&
    !latestPeriod &&
    !yearReply &&
    /^[\p{L}\p{N}][\p{L}\p{N} .,&'’-]*$/u.test(last) &&
    !/^(?:why|what|how|where|can|could)\b/i.test(last)
      ? readCustomers(`reconcile for ${last}`)
      : undefined);
  if (
    messages.length > 1 &&
    !latestPeriod &&
    !latestCustomers?.length &&
    !yearReply &&
    !/\b(?:reconcile|compare|reconciliation)\b/i.test(last)
  ) {
    return {
      kind: "help",
      text: "You can choose a reconciliation period or customers, add a CSV, review source rows, or draft a follow-up.",
    };
  }
  const previousPeriodIndex = prompts
    .slice(0, -1)
    .findLastIndex((prompt) => Boolean(readPeriod(prompt)));
  const period =
    latestPeriod ??
    scope ??
    readPeriod(prompts[previousPeriodIndex] ?? "") ??
    workflowDefaults?.period;
  const customers =
    latestCustomers ??
    scope?.customers ??
    prompts.slice(0, -1).reverse().map(readCustomers).find(Boolean) ??
    workflowDefaults?.customers;
  const customerLabel =
    customers === "all" ? "all customers" : customers?.map(customerName).join(", ");
  if (!period || period === "invalid") {
    return {
      kind: "date_range",
      text:
        period === "invalid"
          ? "Choose a valid start and end date."
          : customerLabel
            ? `Which period should I use for ${customerLabel}?`
            : prompts.length === 1
              ? "I’ll compare your recorded TDS deductions with the tax credit statement. Which period should I use?"
              : "Which period should I use?",
    };
  }
  let dates: Period;
  if ("start" in period) {
    dates = { start: period.start, end: period.end };
  } else {
    const previousYearReply = !latestPeriod
      ? prompts.slice(previousPeriodIndex + 1).findLast((prompt) => yearPattern.test(prompt))
      : undefined;
    const year = period.year ?? Number(yearPattern.exec(previousYearReply ?? "")?.[1]);
    if (!year || year < 100)
      return { kind: "clarify", text: `Which year should I use for ${months[period.month]}?` };
    dates = monthDates(year, period.month);
  }
  if (!customers?.length) {
    return {
      kind: "customer_scope",
      period: dates,
      text: `I’ll use ${describePeriod(dates)}. Which customers should I include?`,
    };
  }
  return planTdsComparison(
    { ...dates, customers },
    { hasStatement, hasDeductions, customerName, workspaceCustomerCount },
  );
}

export function planTdsComparison(
  scope: TdsLiveScope,
  { hasStatement, hasDeductions, customerName, workspaceCustomerCount }: ComparisonSources,
): TdsBrowserTurn {
  if (hasStatement) {
    return hasDeductions(scope)
      ? { kind: "compare", scope }
      : {
          kind: "deductions_unavailable",
          text: "Form 26AS is ready. Recorded deductions for this scope aren’t available, so I can’t compare the records yet.",
          scope,
        };
  }

  const customerLabel =
    scope.customers === "all"
      ? workspaceCustomerCount === 1
        ? "1 workspace customer"
        : `${workspaceCustomerCount > 1 ? "all " : ""}${workspaceCustomerCount} workspace customers`
      : scope.customers.map(customerName).join(", ");
  return {
    kind: "comparison_source",
    text: `For ${describePeriod(scope)} and ${customerLabel}, connect to get Form 26AS or upload the statement.`,
    scope,
    customerLabel,
  };
}
