import type { Product } from "../../billing/index";
import type { Contract } from "../../contracts/index";
import type { Customer } from "../../customers/index";
import type { CreditNote } from "../../sales/index";
import type { DebitNote } from "../../sales/index";
import type { Invoice } from "../../sales/index";
import type { Receipt } from "../../sales/index";
import type { SearchDocument } from "../engine";
import type { BillingReport } from "../../billing/reports";
import type { PartnerPayment } from "../../cashflow/paymentsData";
import type { BankTransaction } from "../../cashflow/bankTransactionsData";
import type { Fee } from "../../billing/index";
import type { ActivityEmail } from "../../customers/index";
import { extendSearchDocuments } from "../adapters";

export interface SearchSources {
  timeZone?: string;
  customers: readonly Customer[];
  products: readonly Product[];
  invoices: readonly Invoice[];
  contracts: readonly Contract[];
  creditNotes: readonly CreditNote[];
  debitNotes: readonly DebitNote[];
  receipts: readonly Receipt[];
  billingReports?: readonly BillingReport[];
  payments?: readonly PartnerPayment[];
  bankTransactions?: readonly BankTransaction[];
  productFeesMap?: Readonly<Record<string, readonly Fee[]>>;
  communications?: readonly ActivityEmail[];
}

function values(...items: (string | undefined)[]): string[] {
  return [...new Set(items.map((item) => item?.trim()).filter((item): item is string => !!item))];
}

function subtitle(...items: (string | undefined)[]): string {
  return values(...items).join(" · ");
}

/**
 * Adapt the same current collections rendered by the app, without loading seeds
 * or retaining entity snapshots. Call again when a source collection changes.
 * Source workspace/permission boundaries remain the caller's responsibility.
 */
export function buildSearchDocuments(sources: SearchSources): SearchDocument[] {
  const byBuyer = new Map<string, Customer[]>();
  const byName = new Map<string, Customer[]>();
  for (const customer of sources.customers) {
    if (customer.buyerId)
      byBuyer.set(customer.buyerId, [...(byBuyer.get(customer.buyerId) ?? []), customer]);
    const name = customer.name.trim().toLocaleLowerCase();
    byName.set(name, [...(byName.get(name) ?? []), customer]);
  }
  function contactKeywords(name: string, buyerId?: string) {
    const matches = buyerId ? byBuyer.get(buyerId) : byName.get(name.trim().toLocaleLowerCase());
    return matches?.length === 1 ? values(matches[0].email, matches[0].domain) : [];
  }
  const documents: SearchDocument[] = [
    ...sources.customers.map((customer): SearchDocument => ({
      id: `customer:${customer.id}`,
      recordId: customer.id,
      kind: "customer",
      title: customer.name,
      subtitle: subtitle(customer.buyerId, customer.email, customer.city),
      identifiers: values(
        customer.id,
        customer.buyerId,
        customer.gst,
        customer.pan,
        customer.email,
      ),
      keywords: values(
        customer.email,
        customer.phone,
        customer.domain,
        customer.city,
        customer.state,
        customer.country,
        customer.internalStakeholder,
        customer.gst,
        customer.pan,
      ),
      status: customer.status,
      customer: customer.name,
      currency: customer.currency,
    })),
    ...sources.products.map((product): SearchDocument => ({
      id: `product:${product.id}`,
      recordId: product.id,
      kind: "product",
      title: product.name,
      subtitle: subtitle(product.code, product.description),
      identifiers: values(product.id, product.code, product.hsn),
      keywords: values(product.description, product.hsn, product.billingType),
      status: product.status,
    })),
    ...sources.invoices.map((invoice): SearchDocument => ({
      id: `invoice:${invoice.id}`,
      recordId: invoice.id,
      kind: "invoice",
      title: invoice.number,
      subtitle: subtitle(invoice.customerName, invoice.date),
      identifiers: values(invoice.id, invoice.number, invoice.buyerId, invoice.irn),
      keywords: values(
        invoice.type,
        invoice.gstTreatment,
        invoice.creditTerm,
        ...contactKeywords(invoice.customerName, invoice.buyerId),
      ),
      status: invoice.invoiceStatus,
      customer: invoice.customerName,
      currency: invoice.currency,
      amount: invoice.invAmt,
      date: invoice.date,
    })),
    ...sources.contracts.map((contract): SearchDocument => ({
      id: `contract:${contract.id}`,
      recordId: contract.id,
      kind: "contract",
      title: contract.contractNumber,
      subtitle: subtitle(contract.customerName, contract.startDate),
      identifiers: values(contract.id, contract.contractNumber, contract.buyerId),
      keywords: values(
        contract.title,
        ...(contract.fees ?? []),
        ...contactKeywords(contract.customerName, contract.buyerId),
      ),
      status: contract.status,
      customer: contract.customerName,
      currency: contract.currency,
      date: contract.startDate,
    })),
    ...sources.creditNotes.map((note): SearchDocument => ({
      id: `credit-note:${note.id}`,
      recordId: note.id,
      kind: "credit-note",
      title: note.number,
      subtitle: subtitle(note.customerName, note.date),
      identifiers: values(note.id, note.number, note.buyerId),
      keywords: values(
        ...contactKeywords(note.customerName, note.buyerId),
        note.type,
        note.originatingInvoice,
        note.appliedInvoices,
        note.internalStakeholder,
      ),
      status: note.status,
      customer: note.customerName,
      currency: note.currency,
      amount: note.amount,
      date: note.date,
    })),
    ...sources.debitNotes.map((note): SearchDocument => ({
      id: `debit-note:${note.id}`,
      recordId: note.id,
      kind: "debit-note",
      title: note.number,
      subtitle: subtitle(note.customerName, note.date),
      identifiers: values(note.id, note.number, note.buyerId, note.irn),
      keywords: values(
        note.type,
        note.internalStakeholder,
        note.gstTreatment,
        note.creditTerm,
        ...contactKeywords(note.customerName, note.buyerId),
      ),
      status: note.debitNoteStatus,
      customer: note.customerName,
      currency: note.currency,
      amount: note.invAmt,
      date: note.date,
    })),
    ...sources.receipts.map((receipt): SearchDocument => ({
      id: `receipt:${receipt.id}`,
      recordId: receipt.id,
      kind: "receipt",
      title: receipt.id,
      subtitle: subtitle(receipt.reference, receipt.customerName),
      identifiers: values(receipt.id, receipt.reference),
      keywords: values(
        receipt.modeOfPayment,
        receipt.source,
        receipt.bank,
        receipt.notes,
        ...contactKeywords(receipt.customerName),
      ),
      status: receipt.status,
      customer: receipt.customerName,
      currency: receipt.currency,
      amount: receipt.amount,
      date: receipt.transactionDate,
    })),
  ];
  return extendSearchDocuments(documents, sources);
}
