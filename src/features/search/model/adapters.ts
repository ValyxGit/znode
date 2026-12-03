import {
  DEFAULT_TIME_ZONE,
  isLocalDate,
  isValidTimeZone,
  localDateAt,
} from "@/lib/dateTime";
import type { SearchDocument } from "../engine";
import type { SearchSources } from "../documents";

type FieldValue = string | number | boolean | null | undefined;

/** Calendar dates stay calendar dates; explicit-offset instants use the workspace zone. */
export function normalizeSearchDate(
  value: string | null | undefined,
  timeZone = DEFAULT_TIME_ZONE,
): string | undefined {
  if (!value) return undefined;
  if (isLocalDate(value)) return value;
  const display = value.match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})(?:, (\d{1,2}):(\d{2}) (AM|PM))?$/i);
  if (display) {
    const months = [
      ["jan", "january"],
      ["feb", "february"],
      ["mar", "march"],
      ["apr", "april"],
      ["may"],
      ["jun", "june"],
      ["jul", "july"],
      ["aug", "august"],
      ["sep", "sept", "september"],
      ["oct", "october"],
      ["nov", "november"],
      ["dec", "december"],
    ];
    const month = months.findIndex((aliases) => aliases.includes(display[2].toLowerCase()));
    if (
      month < 0 ||
      (display[4] && (Number(display[4]) < 1 || Number(display[4]) > 12 || Number(display[5]) > 59))
    )
      return undefined;
    const calendar = `${display[3]}-${String(month + 1).padStart(2, "0")}-${display[1].padStart(2, "0")}`;
    return isLocalDate(calendar) ? calendar : undefined;
  }
  const instant = value.match(
    /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/,
  );
  if (
    !instant ||
    !isLocalDate(instant[1]) ||
    Number(instant[2]) > 23 ||
    Number(instant[3]) > 59 ||
    Number(instant[4] ?? 0) > 59 ||
    !isValidTimeZone(timeZone)
  )
    return undefined;
  if (instant[5] !== "Z") {
    const [hour, minute] = instant[5].slice(1).split(":").map(Number);
    if (hour > 23 || minute > 59) return undefined;
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? localDateAt(parsed, timeZone) : undefined;
}

function fields(document: SearchDocument, values: Record<string, FieldValue>) {
  document.fields = Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  );
}

/** Enrich loaded records only; absent collections and financial links remain absent. */
export function extendSearchDocuments(
  documents: SearchDocument[],
  sources: SearchSources,
): SearchDocument[] {
  const date = (value: string | null | undefined) => normalizeSearchDate(value, sources.timeZone);
  const byId = new Map(documents.map((document) => [document.id, document]));
  for (const customer of sources.customers) {
    const document = byId.get(`customer:${customer.id}`)!;
    fields(document, {
      "customer.name": customer.name,
      "customer.buyer_id": customer.buyerId,
      "customer.status": customer.status,
      "customer.currency": customer.currency,
      "customer.outstanding": customer.outstanding,
    });
  }
  for (const invoice of sources.invoices) {
    fields(byId.get(`invoice:${invoice.id}`)!, {
      "invoice.number": invoice.number,
      "invoice.buyer_id": invoice.buyerId,
      "invoice.status": invoice.invoiceStatus,
      "invoice.currency": invoice.currency,
      "invoice.total": invoice.invAmt,
      "invoice.outstanding": invoice.outstanding,
      "invoice.paid": invoice.paidAmt,
      "invoice.date": date(invoice.date),
      "invoice.due_date": date(invoice.dueDate),
      "invoice.written_off": invoice.writtenOff,
    });
  }
  for (const contract of sources.contracts) {
    fields(byId.get(`contract:${contract.id}`)!, {
      "contract.number": contract.contractNumber,
      "contract.buyer_id": contract.buyerId,
      "contract.status": contract.status,
      "contract.currency": contract.currency,
      "contract.start_date": date(contract.startDate),
      "contract.end_date": date(contract.endDate),
      "contract.auto_renew": contract.contractControls?.autoRenew,
    });
  }
  for (const note of sources.creditNotes) {
    fields(byId.get(`credit-note:${note.id}`)!, {
      "credit_note.number": note.number,
      "credit_note.buyer_id": note.buyerId,
      "credit_note.status": note.status,
      "credit_note.currency": note.currency,
      "credit_note.total": note.amount,
      "credit_note.date": date(note.date),
    });
  }
  for (const note of sources.debitNotes) {
    fields(byId.get(`debit-note:${note.id}`)!, {
      "debit_note.number": note.number,
      "debit_note.buyer_id": note.buyerId,
      "debit_note.status": note.debitNoteStatus,
      "debit_note.currency": note.currency,
      "debit_note.total": note.invAmt,
      "debit_note.date": date(note.date),
    });
  }
  for (const receipt of sources.receipts) {
    fields(byId.get(`receipt:${receipt.id}`)!, {
      "receipt.reference": receipt.reference,
      "receipt.status": receipt.status,
      "receipt.currency": receipt.currency,
      "receipt.total": receipt.amount,
      "receipt.date": date(receipt.transactionDate),
    });
  }
  for (const product of sources.products) {
    fields(byId.get(`product:${product.id}`)!, {
      "product.name": product.name,
      "product.code": product.code,
      "product.status": product.status,
    });
  }
  for (const report of sources.billingReports ?? []) {
    if (report.displayOnlyScenario) continue;
    const document: SearchDocument = {
      id: `billing-report:${report.id}`,
      recordId: report.id,
      kind: "billing-report",
      title: report.billId,
      subtitle: [report.customerName, report.contractNumber].filter(Boolean).join(" · "),
      identifiers: [report.id, report.billId, report.buyerId, report.contractNumber].filter(
        Boolean,
      ),
      keywords: [...(report.fees ?? [])],
      status: report.status,
      customer: report.customerName,
      currency: report.currency,
      amount: report.netPayable,
      date: report.generatedOn,
    };
    fields(document, {
      "billing_report.number": report.billId,
      "billing_report.buyer_id": report.buyerId,
      "billing_report.status": report.status,
      "billing_report.currency": report.currency,
      "billing_report.total": report.netPayable,
      "billing_report.generated_date": date(report.generatedOn),
      "billing_report.start_date": date(report.billingCycleStart),
      "billing_report.end_date": date(report.billingCycleEnd),
    });
    documents.push(document);
  }
  for (const payment of sources.payments ?? []) {
    const document: SearchDocument = {
      id: `payment:${payment.id}`,
      recordId: payment.id,
      kind: "payment",
      title: payment.reference,
      subtitle: [payment.customerName, payment.partnerName].filter(Boolean).join(" · "),
      identifiers: [payment.id, payment.reference],
      keywords: [payment.method, payment.creditNarration ?? ""].filter(Boolean),
      status: payment.status,
      customer: payment.customerName,
      currency: payment.currency,
      amount: payment.amount,
      date: payment.paymentDatetime,
    };
    fields(document, {
      "payment.reference": payment.reference,
      "payment.status": payment.status,
      "payment.currency": payment.currency,
      "payment.total": payment.amount,
      "payment.date": date(payment.paymentDatetime),
      "payment.settled_date": date(payment.settledDatetime),
    });
    documents.push(document);
  }
  for (const transaction of sources.bankTransactions ?? []) {
    const document: SearchDocument = {
      id: `bank-transaction:${transaction.id}`,
      recordId: transaction.id,
      kind: "bank-transaction",
      title: transaction.narration,
      subtitle: [transaction.bank, transaction.date].filter(Boolean).join(" · "),
      identifiers: [transaction.id, transaction.receiptId ?? ""].filter(Boolean),
      keywords: [transaction.category, transaction.bank],
      customer: transaction.matchedCustomerName,
      currency: transaction.currency,
      amount: transaction.amount,
      date: transaction.date,
    };
    fields(document, {
      "bank_transaction.narration": transaction.narration,
      "bank_transaction.category": transaction.category,
      "bank_transaction.currency": transaction.currency,
      "bank_transaction.total": transaction.amount,
      "bank_transaction.date": date(transaction.date),
      "bank_transaction.is_credit": transaction.isCredit,
    });
    documents.push(document);
  }
  for (const [productId, fees] of Object.entries(sources.productFeesMap ?? {})) {
    // Fee IDs are scoped by their product in the source map.
    for (const fee of fees) {
      const document: SearchDocument = {
        id: `fee:${productId}:${fee.id}`,
        recordId: fee.id,
        kind: "fee",
        title: fee.name,
        subtitle: fee.description ?? "",
        identifiers: [fee.id],
        keywords: [...fee.usageDrivers, fee.description ?? ""].filter(Boolean),
        status: fee.status,
        currency: fee.currency,
      };
      fields(document, {
        "fee.name": fee.name,
        "fee.status": fee.status,
        "fee.currency": fee.currency,
        "fee.product_id": productId,
      });
      documents.push(document);
    }
  }

  for (const communication of sources.communications ?? []) {
    const document: SearchDocument = {
      id: `communication:${communication.id}`,
      recordId: communication.id,
      kind: "communication",
      title: communication.subject,
      subtitle: [
        communication.type === "sent" ? "Sent" : "Received",
        communication.senderName,
        communication.sentDate,
      ]
        .filter(Boolean)
        .join(" · "),
      identifiers: [communication.id, ...(communication.invoiceLinks ?? [])],
      keywords: [
        communication.senderEmail,
        communication.senderName,
        communication.bodyPreview,
        communication.fromEmail ?? "",
        communication.toEmail ?? "",
        ...(communication.attachments ?? []).map((attachment) => attachment.fileName),
      ].filter(Boolean),
      date: communication.sentDate,
      attachments: communication.attachments,
    };
    fields(document, {
      "communication.subject": communication.subject,
      "communication.type": communication.type,
      "communication.date": date(communication.sentDate),
      "communication.sender": communication.senderEmail,
    });
    documents.push(document);
  }

  const lookup = new Map<string, SearchDocument[]>();
  for (const document of documents)
    lookup.set(document.id, [...(lookup.get(document.id) ?? []), document]);
  const unique = (id: string) => {
    const matches = lookup.get(id);
    return matches?.length === 1 ? matches[0] : undefined;
  };
  const link = (leftId: string, rightId: string) => {
    const left = unique(leftId);
    const right = unique(rightId);
    if (!left || !right || left === right) return;
    for (const [from, to] of [
      [left, right],
      [right, left],
    ]) {
      from.relations ??= {};
      from.relations[to.kind] = [...new Set([...(from.relations[to.kind] ?? []), to.id])];
    }
  };
  const buyers = new Map<string, string[]>();
  for (const customer of sources.customers) {
    if (customer.buyerId)
      buyers.set(customer.buyerId, [...(buyers.get(customer.buyerId) ?? []), customer.id]);
  }
  for (const document of documents) {
    if (document.kind === "customer") continue;
    const buyer = Object.entries(document.fields ?? {}).find(([key]) =>
      key.endsWith(".buyer_id"),
    )?.[1];
    const matches = typeof buyer === "string" ? buyers.get(buyer) : undefined;
    if (matches?.length === 1) link(document.id, `customer:${matches[0]}`);
  }
  for (const report of sources.billingReports ?? []) {
    if (report.contractId) link(`billing-report:${report.id}`, `contract:${report.contractId}`);
  }
  for (const note of sources.creditNotes) {
    // The source stores an invoice number, not a customer/name heuristic.
    const invoices = sources.invoices.filter(
      (invoice) => invoice.number === note.originatingInvoice,
    );
    if (invoices.length === 1) link(`credit-note:${note.id}`, `invoice:${invoices[0].id}`);
  }
  for (const transaction of sources.bankTransactions ?? []) {
    // Suggested customer categorisation is not a confirmed financial relationship.
    if (transaction.matchedCustomerId && !transaction.aiAutoCategorised)
      link(`bank-transaction:${transaction.id}`, `customer:${transaction.matchedCustomerId}`);
    if (transaction.receiptId)
      link(`bank-transaction:${transaction.id}`, `receipt:${transaction.receiptId}`);
  }
  for (const [productId, fees] of Object.entries(sources.productFeesMap ?? {})) {
    for (const fee of fees) link(`fee:${productId}:${fee.id}`, `product:${productId}`);
  }
  for (const communication of sources.communications ?? []) {
    for (const reference of communication.invoiceLinks ?? []) {
      const invoices = sources.invoices.filter(
        (invoice) => invoice.id === reference || invoice.number === reference,
      );
      if (invoices.length === 1)
        link(`communication:${communication.id}`, `invoice:${invoices[0].id}`);
    }
  }
  return documents;
}
