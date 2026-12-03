import { parseBillingDateToIso } from "../merge";

export type GroupedControlCopyKind =
  "MgUpfront" | "MgOverage" | "MgFeeOverage" | "MgDeficit" | "CapTrueDown";

export interface GroupedControlLineCopyInput {
  kind: GroupedControlCopyKind;
  periodStart: string;
  periodEnd: string;
  feeNames: string[];
  period?: string;
  feeName?: string;
  amount?: string;
}

export interface GroupedControlLineCopy {
  name: string;
  description: string;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dayMonth(input: string): string {
  const iso = parseBillingDateToIso(input);
  if (!iso) return input;
  const [year, month, day] = iso.split("-").map(Number);
  return `${String(day).padStart(2, "0")} ${MONTHS[month - 1]}${year ? ` ${year}` : ""}`;
}

function periodLabel(start: string, end: string, separator = "to"): string {
  const startIso = parseBillingDateToIso(start);
  const endIso = parseBillingDateToIso(end);
  const startLabel = startIso ? dayMonth(startIso).replace(/ \d{4}$/, "") : start;
  const endLabel = endIso ? dayMonth(endIso) : end;
  return `${startLabel} ${separator} ${endLabel}`;
}

export function buildGroupedControlLineCopy(
  input: GroupedControlLineCopyInput,
): GroupedControlLineCopy {
  const fees = input.feeNames.join(", ");
  const period = periodLabel(input.periodStart, input.periodEnd);
  const amount = input.amount ?? "";

  switch (input.kind) {
    case "MgUpfront":
      return {
        name: `${period} Minimum Guarantee (${fees})`,
        description: `Minimum Guarantee for ${fees} billed every ${input.period ?? ""}`.trim(),
      };
    case "MgOverage":
      return {
        name: `Overage - ${period} Minimum Guarantee (${fees})`,
        description: `Fee for usages above ${period} Minimum Guarantee (${fees})`,
      };
    case "MgFeeOverage": {
      const feeName = input.feeName ?? input.feeNames[0] ?? "Fee";
      return {
        name: `${feeName} Overage`,
        description: `${feeName} Overage for excess use over & above ${period} Minimum Guarantee`,
      };
    }
    case "MgDeficit":
      return {
        name: `True-up for ${periodLabel(input.periodStart, input.periodEnd, "-")} Minimum Guarantee (${fees})`,
        description: `True-up adjustment applied to meet ${periodLabel(input.periodStart, input.periodEnd, "-")} Minimum Guarantee (${fees})${amount ? ` for ${amount}` : ""}`,
      };
    case "CapTrueDown":
      return {
        name: `True-down for ${periodLabel(input.periodStart, input.periodEnd, "-")} Maximum Charges (${fees})`,
        description: `True-down adjustment applied to meet ${periodLabel(input.periodStart, input.periodEnd, "-")} Maximum Charges (${fees})${amount ? ` for ${amount}` : ""}`,
      };
  }
}

/** Returns a tax rate only when every included fee has the same rate. */
export function resolveSharedFeeTaxRate(taxRates: Array<string | null>): string | null {
  if (taxRates.length === 0) return null;
  const [first] = taxRates;
  return taxRates.every((rate) => rate === first) ? first : null;
}
