export type TdsLiveMessage = { role: "user" | "assistant"; content: string };
export type TdsLiveScope = { start: string; end: string; customers: "all" | string[] };
export type TdsLiveSource = "deductions" | "statement";
export type TdsLiveContext = {
  messages: TdsLiveMessage[];
  sources: Record<TdsLiveSource, boolean>;
  scope: TdsLiveScope | null;
  hasComparison: boolean;
  today: string;
};
export type TdsLivePlan =
  | { kind: "clarify" | "help" | "customer_scope"; text: string }
  | { kind: "date_range"; text: string; intro?: string }
  | { kind: "compare"; scope: TdsLiveScope }
  | { kind: "upload"; source: TdsLiveSource }
  | { kind: "report"; differencesOnly: boolean }
  | { kind: "totals" }
  | { kind: "evidence"; customer?: string }
  | { kind: "draft"; customer?: string; request: string };

export const tdsLiveSourceNames = {
  deductions: "Recorded TDS deductions",
  statement: "Form 26AS credits",
} as const;

function object(input: unknown): input is Record<string, unknown> {
  return !!input && typeof input === "object" && !Array.isArray(input);
}

function text(input: unknown, limit: number): input is string {
  return typeof input === "string" && input.trim().length > 0 && input.length <= limit;
}

export function isTdsIsoDate(input: unknown): input is string {
  if (typeof input !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(input)) return false;
  const date = new Date(`${input}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === input;
}

function isScope(input: unknown): input is TdsLiveScope {
  return (
    object(input) &&
    isTdsIsoDate(input.start) &&
    isTdsIsoDate(input.end) &&
    input.start <= input.end &&
    (input.customers === "all" ||
      (Array.isArray(input.customers) &&
        input.customers.length > 0 &&
        input.customers.length <= 25 &&
        input.customers.every((customer) => text(customer, 160))))
  );
}

export function readTdsLiveContext(input: unknown): TdsLiveContext | undefined {
  if (
    !object(input) ||
    !Array.isArray(input.messages) ||
    !input.messages.length ||
    input.messages.length > 20 ||
    !object(input.sources) ||
    typeof input.sources.deductions !== "boolean" ||
    typeof input.sources.statement !== "boolean" ||
    typeof input.hasComparison !== "boolean" ||
    !isTdsIsoDate(input.today)
  )
    return;
  const scope = input.scope;
  if (scope !== null && !isScope(scope)) return;
  const messages: TdsLiveMessage[] = [];
  for (const item of input.messages) {
    if (
      !object(item) ||
      (item.role !== "user" && item.role !== "assistant") ||
      !text(item.content, 1600)
    )
      return;
    messages.push({ role: item.role, content: item.content });
  }
  return {
    messages,
    sources: { deductions: input.sources.deductions, statement: input.sources.statement },
    scope: isScope(scope)
      ? { start: scope.start, end: scope.end, customers: scope.customers }
      : null,
    hasComparison: input.hasComparison,
    today: input.today,
  };
}

export function readTdsLivePlan(input: unknown): TdsLivePlan | undefined {
  if (!object(input)) return;
  switch (input.kind) {
    case "clarify":
    case "help":
    case "customer_scope":
      if (text(input.text, 500)) return { kind: input.kind, text: input.text.trim() };
      break;
    case "date_range":
      if (text(input.text, 500)) {
        const intro = text(input.intro, 300) ? input.intro.trim() : undefined;
        return { kind: input.kind, text: input.text.trim(), intro };
      }
      break;
    case "compare":
      if (isScope(input.scope)) return { kind: input.kind, scope: input.scope };
      break;
    case "upload":
      if (input.source === "deductions" || input.source === "statement")
        return { kind: input.kind, source: input.source };
      break;
    case "report":
      if (typeof input.differencesOnly === "boolean")
        return { kind: input.kind, differencesOnly: input.differencesOnly };
      break;
    case "totals":
      return { kind: input.kind };
    case "evidence":
    case "draft": {
      if (input.customer !== undefined && !text(input.customer, 160)) return;
      const customer = typeof input.customer === "string" ? input.customer.trim() : undefined;
      if (input.kind === "evidence") return { kind: input.kind, customer };
      if (text(input.request, 600) && !/[0-9@₹$€£]|https?:/i.test(input.request))
        return { kind: input.kind, customer, request: input.request.trim() };
    }
  }
}
