/** Billing-report provenance prevents deleting the document independently of its source. */
export function billingDocumentDeleteReason(
  document: { billingReportId?: string },
  type: "invoice" | "credit note" = "invoice",
): string | undefined {
  return document.billingReportId
    ? `This ${type} was created from a billing report and can’t be deleted.`
    : undefined;
}
