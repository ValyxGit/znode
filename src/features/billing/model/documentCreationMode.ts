import { isLocalDate } from "@/lib/dateTime";
import type { CreditNote, Invoice, InvoiceDocData } from "../../sales";
import type { BillingReport, BillingReportLineSnapshot } from "./reports";

export type BillingDocumentMode = "draft" | "finalized";

/** Completion checks shared by BR approval and later generated-draft finalization. */
export function validateGeneratedDocument(docData: InvoiceDocData, customerName: string): void {
  const lines = docData.lineItems ?? [docData.lineItem];
  if (!customerName?.trim() || !lines.length || lines.some((line) => !line.name?.trim())) {
    throw new Error("Finalization needs a customer and at least one named line item.");
  }
  const amounts = [
    docData.totalAmount,
    docData.grandTotal,
    docData.netPayable,
    docData.postTaxDiscount,
    ...docData.taxBreakdown.map((row) => row.value),
    ...lines.flatMap((line) => [line.qty, line.grossAmount, line.discount, line.taxableAmount]),
  ];
  if (amounts.some((amount) => !Number.isFinite(amount))) {
    throw new Error("Document amounts must be finite.");
  }
}

export function resolveBillingDocumentMode(
  companyMode: BillingDocumentMode = "finalized",
  override?: BillingDocumentMode | null,
): { mode: BillingDocumentMode; source: "company" | "contract" } {
  return override == null
    ? { mode: companyMode, source: "company" }
    : { mode: override, source: "contract" };
}

export interface BillingReportDocumentPlan {
  invoice?: Invoice;
  creditNote?: CreditNote;
  document: {
    id: string;
    type: "invoice" | "credit-note";
    number: string;
    mode: BillingDocumentMode;
  };
}

/** Browser-local adapter: maps frozen BR values without rerunning pricing or tax. */
export function planBillingReportDocument(
  report: BillingReport,
  mode: BillingDocumentMode,
  now: string,
  documentDate?: string,
): BillingReportDocumentPlan {
  if (report.status !== "Draft" || report.simulation || report.displayOnlyScenario) {
    throw new Error("Only billable Draft billing reports can create documents.");
  }
  if (
    !report.id ||
    !Number.isFinite(report.netPayable) ||
    !report.currency?.trim() ||
    !report.buyerId?.trim()
  ) {
    throw new Error("A billing report needs a finite total, currency and buyer.");
  }
  if (!Number.isFinite(Date.parse(now))) throw new Error("Document creation date is invalid.");
  const leaves = (lines: BillingReportLineSnapshot[]): BillingReportLineSnapshot[] =>
    lines.flatMap((line) => (line.children?.length ? leaves(line.children) : [line]));
  const snapshots = report.lineSnapshots ? leaves(report.lineSnapshots) : undefined;
  const names = snapshots?.length ? snapshots.map((line) => line.feeName) : report.fees;
  if (
    mode === "finalized" &&
    (!report.customerName?.trim() || names.length === 0 || names.some((name) => !name?.trim()))
  ) {
    throw new Error("Finalization needs a customer and at least one named line item.");
  }
  const allLines = (lines: BillingReportLineSnapshot[]): BillingReportLineSnapshot[] =>
    lines.flatMap((line) => [line, ...allLines(line.children ?? [])]);
  for (const line of allLines(report.lineSnapshots ?? [])) {
    if (line.currency && line.currency !== report.currency)
      throw new Error("Billing report currencies must match.");
    for (const amount of [line.preTaxAmount, line.discountAmount, line.taxAmount, line.netAmount]) {
      if (amount !== undefined && !Number.isFinite(amount))
        throw new Error("Billing report line amounts must be finite.");
    }
  }
  const isCredit = report.netPayable < 0;
  const amount = Math.abs(report.netPayable);
  const key = encodeURIComponent(report.id);
  const type = isCredit ? "credit-note" : "invoice";
  const id = `br-document:${report.id}`;
  const number = `${isCredit ? "BR-CN" : "BR-INV"}-${key}`;
  const date = documentDate ?? now.slice(0, 10);
  if (!isLocalDate(date)) throw new Error("Choose a valid document date.");
  const document = { id, type, number, mode } as const;
  const party = { name: report.customerName, address: "", stateCode: "", gstin: "", pan: "" };
  const emptyLine: InvoiceDocData["lineItem"] = {
    name: "",
    description: "",
    hsnSac: "",
    qty: 1,
    grossAmount: 0,
    discount: 0,
    taxableAmount: 0,
    taxType: "",
    tds: "",
  };
  const completeSnapshots =
    snapshots?.length &&
    snapshots.every((line) => line.preTaxAmount !== undefined || line.netAmount !== undefined);
  const lineItems = completeSnapshots
    ? snapshots.map((line) => {
        const sign = isCredit ? -1 : 1;
        const discount = (line.discountAmount ?? 0) * sign;
        const taxable =
          (line.preTaxAmount ??
            (line.netAmount ?? 0) - (line.taxAmount ?? 0) + (line.discountAmount ?? 0)) *
            sign -
          discount;
        return {
          ...emptyLine,
          name: line.feeName,
          description: line.description ?? "",
          hsnSac: line.hsnSac ?? "",
          grossAmount: taxable + discount,
          discount,
          taxableAmount: taxable,
          taxType: line.taxRate ?? "",
        };
      })
    : // Legacy BRs only expose their total: retain one aggregate line, never invent per-fee prices.
      [
        {
          ...emptyLine,
          name: names.join(", "),
          description: `Billing report ${report.billId}`,
          grossAmount: amount,
          taxableAmount: amount,
        },
      ];
  const taxAmount =
    (snapshots?.reduce((sum, line) => sum + (line.taxAmount ?? 0), 0) ?? 0) * (isCredit ? -1 : 1);
  // BRs expose aggregate tax, but not the statutory components required by
  // the accounting engine. Keep the snapshot and hold posting rather than
  // silently recognizing tax as revenue or guessing its allocation.
  const accountingHoldReason = snapshots?.some((line) => (line.taxAmount ?? 0) !== 0)
    ? "Tax components are unavailable on this billing report. Review the tax allocation before accounting posting."
    : undefined;
  const docData: InvoiceDocData = {
    seller: { name: "", address: "", gstin: "", pan: "", cin: "", stateCode: "" },
    billTo: { ...party },
    shipTo: { ...party },
    invoiceReference: report.billId,
    placeOfSupply: "",
    lineItem: lineItems[0] ?? emptyLine,
    lineItems,
    taxBreakdown: taxAmount ? [{ label: "Tax", value: taxAmount }] : [],
    totalAmount: amount,
    postTaxDiscount: 0,
    grandTotal: amount,
    netPayable: amount,
    signatureCompany: "",
    postingsCount: 0,
    adjustmentsCount: 0,
    attachmentsCount: 0,
    paymentTerms: "",
    termsAndConditions: "",
    bankDetails: {
      beneficiaryName: "",
      accountNo: "",
      ifscCode: "",
      swiftCode: "",
      bankName: "",
      lines: [],
    },
  };
  if (mode === "finalized") validateGeneratedDocument(docData, report.customerName);
  if (isCredit) {
    return {
      document,
      creditNote: {
        id,
        number,
        date,
        customerName: report.customerName,
        buyerId: report.buyerId,
        type: `Billing report ${report.billId}`,
        amount,
        availableToApply: mode === "draft" ? 0 : amount,
        status: mode === "draft" ? "Draft" : "Unapplied",
        currency: report.currency,
        invAmt: amount,
        originatingInvoice: "",
        appliedInvoices: "",
        internalStakeholder: "",
        gstTreatment: "",
        taxBreakdown: docData.taxBreakdown,
        docData,
        billingReportId: report.id,
        accountingHoldReason,
      },
    };
  }
  return {
    document,
    invoice: {
      id,
      number,
      type: "Invoice",
      date,
      customerName: report.customerName,
      buyerId: report.buyerId,
      promiseToPayDate: "",
      dueDate: "",
      dueDays: null,
      dueDaysLabel: null,
      outstanding: amount,
      acceptanceStatus: "",
      invoiceStatus: mode === "draft" ? "Draft" : "Due",
      currency: report.currency,
      invAmt: amount,
      paidAmt: 0,
      gstTreatment: "",
      docData,
      billingReportId: report.id,
      accountingHoldReason,
    },
  };
}
