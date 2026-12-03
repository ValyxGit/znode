import type { SearchDocument, SearchHit, SearchScope } from "../engine";
import { compareQueryDecimals, type SearchClarification } from "../query";
import { parseUniversalQuery } from "../queryParser";

export type DemoInvoiceRanking = "largest-invoices" | "oldest-overdue";

export type DemoInterpretation =
  | { query: string; explanation?: string; ranking?: DemoInvoiceRanking }
  | { clarification: string }
  | { unsupported: string };

export const PAYMENT_DELAY_DEMO_QUERY =
  "SHOW customers WHERE invoice.status:overdue AND invoice.outstanding:>0";

/** Evidence comes only from explicitly linked, loaded invoices; never infer customer identity by name. */
export function explainDemoPaymentDelays(
  hits: SearchHit[],
  documents: SearchDocument[],
): SearchHit[] {
  const byId = new Map(documents.map((document) => [document.id, document]));
  return hits
    .map((hit) => {
      if (hit.document.kind !== "customer") return hit;
      const invoiceIds = new Set([
        ...(hit.document.relations?.invoice ?? []),
        ...documents
          .filter(
            (document) =>
              document.kind === "invoice" &&
              document.relations?.customer?.includes(hit.document.id),
          )
          .map((document) => document.id),
      ]);
      const invoices = [...invoiceIds]
        .map((id) => byId.get(id))
        .filter((document): document is SearchDocument => {
          if (
            !document ||
            document.kind !== "invoice" ||
            document.status?.trim().toLowerCase() !== "overdue"
          )
            return false;
          const balance = document.fields?.["invoice.outstanding"] ?? document.fields?.outstanding;
          return balance != null && compareQueryDecimals(String(balance), "0") === 1;
        });
      const references = invoices.map((invoice) => invoice.title).join(", ");
      return {
        ...hit,
        score: invoices.length,
        matchedField: "demo-evidence",
        matchedText: `${invoices.length} overdue ${invoices.length === 1 ? "invoice" : "invoices"} with outstanding balances`,
        supportingReferences: references ? invoices.map((invoice) => invoice.title) : [],
      };
    })
    .sort((a, b) => b.score - a.score || a.document.title.localeCompare(b.document.title));
}

/** Bounded browser-only interpreter. Results always come from the existing loaded-record evaluator. */
export function interpretDemoSearch(
  source: string,
  scope: SearchScope,
  today: string,
  clarifications: SearchClarification[] = [],
): DemoInterpretation {
  if (source.length > 512) return { unsupported: "Keep your search under 512 characters." };
  const text = source
    .trim()
    .replace(/[?.!]$/, "")
    .replace(/\s+/g, " ");
  const phrase = text.replace(/^(?:find|show|list)(?: me)?(?: all)? /i, "");
  const finish = (
    kind: "invoice" | "contract" | "customer",
    clauses: string[],
  ): DemoInterpretation => {
    if (scope !== "all" && scope !== kind)
      return {
        unsupported: `Choose ${{ invoice: "Invoices", contract: "Contracts", customer: "Customers" }[kind]} or All for this search.`,
      };
    const query = `SHOW ${kind}s WHERE ${clauses.join(" AND ")}`;
    const parsed = parseUniversalQuery(query);
    return parsed.plan ? { query } : { unsupported: parsed.error ?? "Try another search." };
  };
  if (/^customers struggling to pay on time$/i.test(phrase)) {
    const result = finish("customer", ["invoice.status:overdue", "invoice.outstanding:>0"]);
    return "query" in result
      ? {
          ...result,
          explanation:
            "Customers with overdue invoices that still have an unpaid balance, ranked by the number of supporting invoices.",
        }
      : result;
  }
  if (/^(?:large|big|high[- ]value) invoices$/i.test(phrase)) {
    const result = finish("invoice", ["invoice.total:>0"]);
    return "query" in result ? { ...result, ranking: "largest-invoices" } : result;
  }

  const vagueAge =
    /^(?:invoices (?:that (?:are|have been) )?overdue (?:for|from) (?:a )?long time|long[- ]overdue invoices)$/i.test(
      phrase,
    );
  const explicitAge = phrase.match(
    /^invoices (?:that (?:are|have been) )?overdue (?:for )?(?:more than|over) (\d{1,5}) days$/i,
  );
  if (vagueAge || explicitAge) {
    if (scope !== "all" && scope !== "invoice")
      return { unsupported: "Choose Invoices or All records for this search." };
    const days = explicitAge ? Number(explicitAge[1]) : undefined;
    if (days !== undefined && (days < 1 || days > 36500))
      return { unsupported: "Use a whole number of overdue days between 1 and 36500." };
    const anchor = new Date(`${today}T00:00:00Z`);
    if (Number.isNaN(anchor.getTime()) || anchor.toISOString().slice(0, 10) !== today)
      return { unsupported: "The workspace calendar date is unavailable." };
    if (days !== undefined) anchor.setUTCDate(anchor.getUTCDate() - days);
    const boundary = anchor.toISOString().slice(0, 10);
    const result = finish("invoice", [
      "invoice.status:overdue",
      "invoice.outstanding:>0",
      `invoice.due_date:<${boundary}`,
    ]);
    return "query" in result ? { ...result, ranking: "oldest-overdue" } : result;
  }

  const status = phrase.match(/^(overdue|paid|draft|unpaid) invoices$/i);
  if (status)
    return finish("invoice", [
      status[1].toLowerCase() === "unpaid"
        ? "invoice.outstanding:>0"
        : `invoice.status:${status[1].toLowerCase()}`,
    ]);
  const contracts = phrase.match(/^(active|expired|draft|cancelled) contracts$/i);
  if (contracts) return finish("contract", [`contract.status:${contracts[1].toLowerCase()}`]);

  const money = phrase.match(
    /^(overdue )?invoices (above|over|below|under) (?:(INR|USD|EUR|GBP|AED|₹) )?(\d+(?:\.\d{1,2})?)\s*(lakh|lakhs|lac|lacs|crore|crores|k|million)?$/i,
  );
  if (money) {
    const currencyAnswer = [...clarifications]
      .reverse()
      .find((item) =>
        ["Which currency should I use?", "Which currency should I use? (e.g. INR)"].includes(
          item.question,
        ),
      )
      ?.answer.trim()
      .toUpperCase();
    const currency = money[3] === "₹" ? "INR" : (money[3]?.toUpperCase() ?? currencyAnswer);
    if (!currency) return { clarification: "Which currency should I use?" };
    if (!["INR", "USD", "EUR", "GBP", "AED"].includes(currency))
      return { clarification: "Which currency should I use?" };
    const multipliers: Record<string, bigint> = {
      lakh: BigInt(100000),
      lakhs: BigInt(100000),
      lac: BigInt(100000),
      lacs: BigInt(100000),
      crore: BigInt(10000000),
      crores: BigInt(10000000),
      k: BigInt(1000),
      million: BigInt(1000000),
    };
    const [whole, fraction = ""] = money[4].split(".");
    const minor =
      BigInt(whole + fraction.padEnd(2, "0")) * (multipliers[money[5]?.toLowerCase()] ?? BigInt(1));
    const amount = `${minor / BigInt(100)}.${String(minor % BigInt(100)).padStart(2, "0")}`;
    const overdue = Boolean(money[1]);
    return finish("invoice", [
      ...(overdue ? ["invoice.status:overdue"] : []),
      `invoice.${overdue ? "outstanding" : "total"}:${/^(above|over)$/i.test(money[2]) ? ">" : "<"}${amount}`,
      `invoice.currency:${currency}`,
    ]);
  }

  const customer = phrase.match(/^invoices for (.+)$/i);
  // Reject extra conditions rather than treating them as part of a customer name.
  if (
    customer &&
    !/\b(and|or|above|below|over|under|with|without|before|after|except)\b/i.test(customer[1])
  )
    return finish("invoice", [`customer:${JSON.stringify(customer[1])}`]);

  const relative = phrase.match(
    /^(invoices from the last|contracts ending in the next) (\d{1,3}) days$/i,
  );
  if (relative && Number(relative[2]) > 0) {
    const days = Number(relative[2]);
    const anchor = new Date(`${today}T00:00:00Z`);
    if (Number.isNaN(anchor.getTime()) || anchor.toISOString().slice(0, 10) !== today)
      return { unsupported: "The workspace calendar date is unavailable." };
    const invoices = relative[1].toLowerCase().startsWith("invoices");
    // Calendar windows include today and contain exactly the requested number of dates.
    anchor.setUTCDate(anchor.getUTCDate() + (invoices ? -(days - 1) : days - 1));
    const boundary = anchor.toISOString().slice(0, 10);
    return invoices
      ? finish("invoice", [`invoice.date:>=${boundary}`, `invoice.date:<=${today}`])
      : finish("contract", [`contract.end_date:>=${today}`, `contract.end_date:<=${boundary}`]);
  }
  return {
    unsupported:
      "The complete request could not be interpreted in this frontend demo. Try “Find overdue invoices above INR 10000” or search these words.",
  };
}

/** Rank eligible invoices without inventing a large/old cutoff or converting currencies. */
export function rankDemoInvoices(hits: SearchHit[], ranking?: DemoInvoiceRanking): SearchHit[] {
  if (!ranking) return hits;
  const currency = (hit: SearchHit) =>
    hit.document.currency?.trim().toUpperCase() || `unknown:${hit.document.id}`;
  const currencyOrder = new Map<string, number>();
  for (const hit of hits) {
    const key = currency(hit);
    if (!currencyOrder.has(key)) currencyOrder.set(key, currencyOrder.size);
  }
  const total = (hit: SearchHit) =>
    String(
      hit.document.fields?.["invoice.total"] ??
        hit.document.fields?.total ??
        hit.document.amount ??
        "",
    );
  const due = (hit: SearchHit) =>
    String(hit.document.fields?.["invoice.due_date"] ?? hit.document.fields?.due_date ?? "");
  const ranked = [...hits].sort((a, b) => {
    if (ranking === "oldest-overdue")
      return due(a).localeCompare(due(b)) || a.document.id.localeCompare(b.document.id);
    const currencyDifference = currencyOrder.get(currency(a))! - currencyOrder.get(currency(b))!;
    return (
      currencyDifference ||
      (compareQueryDecimals(total(b), total(a)) ?? 0) ||
      a.document.id.localeCompare(b.document.id)
    );
  });
  return ranking === "oldest-overdue"
    ? ranked.map((hit) => ({
        ...hit,
        matchedField: "demo-ranking",
        matchedText: `Due ${due(hit)}`,
      }))
    : ranked;
}
