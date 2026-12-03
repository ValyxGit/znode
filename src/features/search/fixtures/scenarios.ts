import type { SearchDocument } from "../engine";

/** Local walkthrough records and deterministic service outcomes, isolated to Fynd. */
const invoice = (
  number: string,
  amount: number,
  customer = "Meridian Retail Ltd",
): SearchDocument => ({
  id: `invoice:search-${number}`,
  recordId: `search-${number}`,
  kind: "invoice",
  title: number,
  subtitle: `${customer} · 23 Oct 2026`,
  identifiers: [number],
  keywords: [customer],
  customer,
  date: "23 Oct 2026",
  amount,
  currency: "INR",
  status: "Due",
  fields: {
    "invoice.number": number,
    "invoice.date": "2026-10-23",
    "invoice.due_date": "2026-11-22",
    "invoice.total": amount,
    "invoice.currency": "INR",
    "invoice.status": "Due",
    "invoice.outstanding": amount,
  },
});

export const SEARCH_SCENARIO_DOCUMENTS: SearchDocument[] = [
  invoice("INV-2026-0901", 48000, "Acme Holdings Ltd"),
  invoice("INV-2026-0902", 28500, "Beta Industries"),
  {
    ...invoice("INV-2026-0903", 64200),
    keywords: ["payment advice", "remittance", "Meridian Retail Ltd"],
  },
  {
    id: "communication:search-meridian-advice",
    recordId: "search-meridian-advice",
    kind: "communication",
    title: "Payment advice — Meridian October settlement",
    subtitle: "Received · Ananya Shah · 23 Oct 2026, 2:30 PM",
    identifiers: ["INV-2026-0903"],
    keywords: [
      "payment advice",
      "remittance",
      "Meridian Retail Ltd",
      "Meridian_March_Settlement.pdf",
      "bank_confirmation.png",
      "invoice_list.csv",
    ],
    date: "23 Oct 2026, 2:30 PM",
    customer: "Meridian Retail Ltd",
    fields: {
      "communication.sender": "ananya.shah@meridian.example",
      "communication.date": "2026-10-23",
      "communication.type": "Received",
    },
    relations: { invoice: ["invoice:search-INV-2026-0903"] },
    attachments: [
      {
        id: "search-meridian-pdf",
        fileName: "Meridian_March_Settlement.pdf",
        sizeBytes: 34334,
        mediaType: "application/pdf",
        previewUrl: "/attachments/demo/Meridian_March_Settlement.pdf",
        downloadUrl: "/attachments/demo/Meridian_March_Settlement.pdf",
      },
      {
        id: "search-meridian-image",
        fileName: "bank_confirmation.png",
        sizeBytes: 65766,
        mediaType: "image/png",
        previewUrl: "/attachments/demo/bank_confirmation.png",
        downloadUrl: "/attachments/demo/bank_confirmation.png",
      },
      {
        id: "search-meridian-csv",
        fileName: "invoice_list.csv",
        sizeBytes: 69,
        mediaType: "text/csv",
        previewUrl: "/attachments/demo/invoice_list.csv",
        downloadUrl: "/attachments/demo/invoice_list.csv",
      },
    ],
  },
  ...Array.from({ length: 18 }, (_, index) => ({
    ...invoice(`INV-SET-2026-${String(index + 1).padStart(4, "0")}`, 12500 + index * 1750),
    keywords: ["settlement", "Meridian Retail Ltd"],
    subtitle: "Meridian Retail Ltd · October settlement · 23 Oct 2026",
  })),
];

export function searchScenarioDocuments(workspaceId: string): SearchDocument[] {
  return workspaceId === "fynd" ? SEARCH_SCENARIO_DOCUMENTS : [];
}

export function searchScenarioOutcome(workspaceId: string, id: string) {
  if (workspaceId !== "fynd") return undefined;
  if (id === "invoice:search-INV-2026-0901") return "access-revoked" as const;
  if (id === "invoice:search-INV-2026-0902") return "unavailable" as const;
  return undefined;
}

export function isSearchScenarioDocument(workspaceId: string, id: string) {
  return searchScenarioDocuments(workspaceId).some((document) => document.id === id);
}

export function searchScenarioFailures(workspaceId: string, query: string) {
  const value = query.trim().toLowerCase();
  return {
    partialSource: workspaceId === "fynd" && value === "payment advice",
    appendFailure: workspaceId === "fynd" && value === "settlement",
  };
}
