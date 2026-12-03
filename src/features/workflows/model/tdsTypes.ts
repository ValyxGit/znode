/** Local prototype only. Monetary values are integer INR paise. */
export type TdsScope = { start: string; end: string; customerIds: string[] };
export type TdsCustomer = {
  id: string;
  name: string;
  tan: string;
  contacts: { id: string; name: string; email: string; role: string }[];
};
export type TdsDeduction = {
  id: string;
  customerId: string;
  sourceRow?: number;
  invoice: string;
  payment: string;
  date: string;
  paise: number;
};
export type TdsCredit = { id: string; tan: string; date: string; paise: number; sourceRow: number };
export type TdsStatus = "Matched" | "Short credit" | "No credit found" | "Needs review";
export type TdsRow = {
  id: string;
  customer: TdsCustomer;
  deductions: TdsDeduction[];
  credits: TdsCredit[];
  expected: number;
  credited: number;
  difference: number;
  status: TdsStatus;
};
export type TdsSource = "sample" | "portal" | "upload";
export type TdsStatement = {
  fileName: string;
  source: TdsSource;
  importedAt: string;
  credits: TdsCredit[];
};
export type TdsRun = {
  statement?: TdsStatement;
  id: string;
  scope: TdsScope;
  source: TdsSource;
  createdAt: string;
  rows: TdsRow[];
  unassigned: TdsCredit[];
  reviewedAt?: string;
};
export type TdsDraft = {
  id: string;
  runId: string;
  row: TdsRow;
  contactId: string;
  subject: string;
  message: string;
  savedAt?: string;
};
export type TdsReceipt = {
  id: string;
  draft: TdsDraft;
  recipient: TdsCustomer["contacts"][number];
  sentAt: string;
};
export type TdsCase = {
  title?: string;
  statement?: TdsStatement;
  savedDrafts?: { id: string; savedAt: string; draft: TdsDraft }[];
  conversation?: TdsChat;
  prompt: string;
  stage: "setup" | "connection" | "running" | "report";
  scope: TdsScope;
  source: TdsSource;
  runs: TdsRun[];
  selectedIds: string[];
  drafts: TdsDraft[];
  receipts: TdsReceipt[];
  showActivity: boolean;
  note: string;
};

export type TdsQuestion = "period" | "customers" | "source" | "connection" | "upload";
export type TdsMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  kind?:
    | "question"
    | "statement"
    | "summary"
    | "report"
    | "evidence"
    | "drafts"
    | "receipt"
    | "activity";
  statement?: TdsStatement;
  scope?: TdsScope;
  question?: TdsQuestion;
  runId?: string;
  rowId?: string;
  rowIds?: string[];
  choices?: { label: string; prompt: string }[];
  draftIds?: string[];
  receiptId?: string;
};
export type TdsChat = {
  version: 1;
  messages: TdsMessage[];
  question: TdsQuestion | null;
  periodKnown: boolean;
  customersKnown: boolean;
  pending?: {
    id: number;
    kind: "understand" | "fetch" | "reconcile" | "reply" | "send";
    draft?: TdsDraft;
    input: string;
    phase: number;
    status: "running" | "stopped";
  };
};
