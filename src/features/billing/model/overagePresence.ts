import type { BillingReport, BillingReportLineSnapshot } from "../reports";

function isOverage(line: BillingReportLineSnapshot): boolean {
  return (
    line.feeKind === "PrepaidOverage" ||
    line.groupedControlKind === "MgOverage" ||
    line.groupedControlKind === "MgFeeOverage" ||
    Boolean(line.children?.some(isOverage))
  );
}

/** Legacy rows without snapshots have unknown classification, not verified absence. */
export function overagePresence(report: BillingReport): "present" | "not_present" | undefined {
  if (!report.lineSnapshots?.length) return undefined;
  return report.lineSnapshots.some(isOverage) ? "present" : "not_present";
}
