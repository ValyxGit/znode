import type {
  TdsCase,
  TdsCredit,
  TdsDeduction,
  TdsDraft,
  TdsRow,
  TdsScope,
  TdsCustomer,
} from "./tdsTypes";
export const TDS_PROMPT =
  "Reconcile TDS for July to September 2026 and help me follow up on missing credits.";
export const TDS_STATEMENT = "form26as-fy2026-27-sample.csv";
export const TDS_SELLER = "Seller PAN: •••••1234F · Sample";
export type TdsData = {
  customers: TdsCustomer[];
  deductions: TdsDeduction[];
  credits: TdsCredit[];
};
export function createTdsCase(customers: TdsCustomer[]): TdsCase {
  return {
    prompt: TDS_PROMPT,
    stage: "setup",
    scope: { start: "2026-07-01", end: "2026-09-30", customerIds: customers.map((c) => c.id) },
    source: "sample",
    runs: [],
    selectedIds: [],
    drafts: [],
    receipts: [],
    showActivity: false,
    note: "",
  };
}
export function isTdsPrompt(value: string) {
  return /\btds\b|\b26\s?as\b|tax[- ]credit/i.test(value);
}
export const tdsMoney = (paise: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
export const tdsDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date.length === 10 ? `${date}T00:00:00+05:30` : date));
export const tdsPeriod = (scope: Pick<TdsScope, "start" | "end">) =>
  `${tdsDate(scope.start)} – ${tdsDate(scope.end)}`;
export function validTdsScope(scope: TdsScope, customers?: TdsCustomer[]) {
  const realDate = (date: string) => {
    const parsed = new Date(`${date}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  };
  return (
    realDate(scope.start) &&
    realDate(scope.end) &&
    /^2026-\d\d-\d\d$/.test(scope.start) &&
    /^2026-\d\d-\d\d$/.test(scope.end) &&
    scope.start >= "2026-04-01" &&
    scope.end <= "2026-11-20" &&
    scope.start <= scope.end &&
    scope.customerIds.length > 0 &&
    (!customers || scope.customerIds.every((id) => customers.some((c) => c.id === id)))
  );
}
export function reconcileTds(scope: TdsScope, data: TdsData) {
  const { customers, deductions, credits } = data;
  const inPeriod = (row: { date: string }) => row.date >= scope.start && row.date <= scope.end;
  // A repeated source identifier is one entry, never a second tax credit.
  const uniqueCredits = [...new Map(credits.map((row) => [row.id, row])).values()].filter(inPeriod);
  const rows: TdsRow[] = customers
    .filter((c) => scope.customerIds.includes(c.id))
    .flatMap((customer) => {
      const recorded = deductions.filter((row) => row.customerId === customer.id && inPeriod(row));
      if (!recorded.length) return [];
      const found = uniqueCredits.filter((row) => row.tan === customer.tan);
      const expected = recorded.reduce((sum, row) => sum + row.paise, 0);
      const credited = found.reduce((sum, row) => sum + row.paise, 0);
      return [
        {
          id: customer.id,
          customer,
          deductions: recorded,
          credits: found,
          expected,
          credited,
          difference: Math.max(0, expected - credited),
          status:
            credited > expected
              ? "Needs review"
              : credited === expected
                ? "Matched"
                : credited === 0
                  ? "No credit found"
                  : "Short credit",
        } satisfies TdsRow,
      ];
    });
  // Credits for a known but unselected customer are outside scope, not unassigned.
  const unassigned = uniqueCredits.filter((row) => !customers.some((c) => c.tan === row.tan));
  return { rows, unassigned };
}
export function tdsTotals(rows: TdsRow[]) {
  return rows.reduce(
    (sum, row) => ({
      expected: sum.expected + row.expected,
      credited: sum.credited + row.credited,
      difference: sum.difference + row.difference,
    }),
    { expected: 0, credited: 0, difference: 0 },
  );
}
export function completeTdsRun(state: TdsCase, at: string, data: TdsData): TdsCase {
  if (state.stage !== "running" || !validTdsScope(state.scope, data.customers)) return state;
  const result = reconcileTds(
    state.scope,
    state.statement ? { ...data, credits: state.statement.credits } : data,
  );
  return {
    ...state,
    stage: "report",
    selectedIds: [],
    note: "",
    showActivity: false,
    runs: [
      ...state.runs,
      {
        id: `TDS-${state.runs.length + 1}`,
        scope: { ...state.scope, customerIds: [...state.scope.customerIds] },
        source: state.source,
        statement: state.statement
          ? {
              ...state.statement,
              credits: state.statement.credits.map((credit) => ({ ...credit })),
            }
          : undefined,
        createdAt: at,
        ...result,
      },
    ],
  };
}
export function prepareTdsDrafts(state: TdsCase): TdsCase {
  const run = state.runs.at(-1);
  if (!run) return state;
  const selected = run.rows.filter(
    (row) =>
      state.selectedIds.includes(row.id) && row.difference > 0 && row.status !== "Needs review",
  );
  if (!selected.length)
    return {
      ...state,
      note: "Select a customer with short or missing credit to prepare a follow-up.",
    };
  if (
    selected.every((row) => state.receipts.some((receipt) => receipt.id === `${run.id}-${row.id}`))
  ) {
    return {
      ...state,
      showActivity: true,
      note: "Follow-ups for these customers have already been sent in this sample run. The sent messages are in Activity.",
    };
  }
  const drafts = selected.map((row) => {
    const id = `${run.id}-${row.id}`;
    return (
      state.drafts.find((d) => d.id === id) ??
      ({
        id,
        runId: run.id,
        row,
        contactId: "",
        subject: `TDS credit clarification · ${tdsPeriod(run.scope)}`,
        message: `Hello,\n\nWe are reconciling TDS for ${tdsPeriod(run.scope)}. Our records show ${tdsMoney(row.expected)} deducted against ${row.deductions.map((d) => d.invoice).join(", ")}. The sample Form 26AS statement reflects ${tdsMoney(row.credited)} against TAN ${row.customer.tan}, leaving a difference of ${tdsMoney(row.difference)}.\n\nCould you share the TDS payment challan or proof of deposit against our PAN, or clarify this difference? The statement credit is compared at customer and period level; we have not allocated it to individual invoices.\n\nThank you,\nFinance team`,
      } satisfies TdsDraft)
    );
  });
  return {
    ...state,
    drafts: [
      ...state.drafts,
      ...drafts.filter((d) => !state.drafts.some((existing) => existing.id === d.id)),
    ],
    note: "",
  };
}
export function sendTdsDraft(state: TdsCase, id: string, at: string): TdsCase {
  if (state.receipts.some((r) => r.id === id)) return state;
  const draft = state.drafts.find((d) => d.id === id);
  const recipient = draft?.row.customer.contacts.find((c) => c.id === draft.contactId);
  if (!draft || !recipient || !draft.subject.trim() || !draft.message.trim()) return state;
  return {
    ...state,
    receipts: [
      ...state.receipts,
      { id, draft: { ...draft }, recipient: { ...recipient }, sentAt: at },
    ],
    note: "",
  };
}
export function tdsReportStatus(row: TdsRow) {
  return row.credited > row.expected ? "Credit exceeds deductions" : row.status;
}

export function tdsReportRecords(
  rows: TdsRow[],
  scope?: TdsScope,
  buyerIds?: ReadonlyMap<string, string>,
) {
  return [
    [
      "Customer",
      ...(buyerIds ? ["Buyer ID"] : []),
      "TAN",
      "Invoices",
      buyerIds ? "Recorded TDS (INR)" : "TDS recorded (INR)",
      buyerIds ? "Form 26AS credit (INR)" : "Statement credit (INR)",
      "Difference (INR)",
      "Status",
      "Period start",
      "Period end",
    ],
    ...rows.map((r) => [
      r.customer.name,
      ...(buyerIds ? [buyerIds.get(r.customer.id) ?? ""] : []),
      r.customer.tan,
      r.deductions.map((d) => d.invoice).join("; "),
      (r.expected / 100).toFixed(2),
      (r.credited / 100).toFixed(2),
      ((buyerIds ? r.expected - r.credited : r.difference) / 100).toFixed(2),
      buyerIds ? tdsReportStatus(r) : r.status,
      scope?.start ?? "",
      scope?.end ?? "",
    ]),
  ];
}

export function tdsCsv(rows: TdsRow[], scope?: TdsScope, buyerIds?: ReadonlyMap<string, string>) {
  const textColumns = buyerIds ? 4 : 3;
  return tdsReportRecords(rows, scope, buyerIds)
    .map((row, rowIndex) =>
      row
        .map((value, column) => {
          // Keep imported identifiers and names as text when opened in a spreadsheet.
          const prefix =
            rowIndex > 0 && column < textColumns && /^\s*[=+\-@]/.test(value) ? "'" : "";
          return `"${prefix}${value.replaceAll('"', '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");
}
// Exported input shapes for fixture-independent reconciliation tests.
export type { TdsCredit, TdsDeduction };
