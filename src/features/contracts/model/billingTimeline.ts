import { parseBillingDateToIso } from "../../billing/merge";
import { addLocalDays } from "@/lib/dateTime";
import type { BillingReportStatus } from "../../billing/reports";
import type { LocalDate } from "@/types/dateTime";

export type BillingTimelineUnit = "day" | "week" | "month" | "year";

export interface BillingTimelineContractInput {
  id: string;
  contractNumber: string;
  startDate: string;
  endDate: string;
  status: "Draft" | "Active" | "Cancelled" | "Scheduled" | "Expired";
}

export interface BillingTimelineFeeInput {
  id: string;
  feeName: string;
  billingType: "Postpaid" | "Prepaid";
  billingCycleAmount: number;
  billingCycleUnit: BillingTimelineUnit;
  durationMode: "cycle" | "date";
  durationStart: string;
  durationEnd: string;
  firstBillingPeriodEndDate?: string;
}

export interface BillingTimelineReportInput {
  id: string;
  billId: string;
  contractId?: string;
  contractNumber: string;
  status: BillingReportStatus;
  generatedOn: string;
  fees?: string[];
  billingCycleStart?: string;
  billingCycleEnd?: string;
  netPayable?: number;
  currency?: string;
  approval?: {
    approvedAt: string;
    approvedBy?: string;
  };
}

export interface BillingTimelineMonth {
  key: string;
  year: number;
  month: number;
  label: string;
  dayTicks: number[];
}

export interface BillingTimelineReportMarker {
  date: LocalDate;
  reports: Array<{
    id: string;
    billId: string;
    status: "Draft" | "Approved";
    fees: string[];
    approvedOn?: LocalDate;
    approvedBy?: string;
    billingCycleStart?: LocalDate;
    billingCycleEnd?: LocalDate;
    netPayable?: number;
    currency?: string;
  }>;
  draftCount: number;
  approvedCount: number;
}

export interface BillingTimelineUpcomingReportMarker {
  date: LocalDate;
  periodStart: LocalDate;
  periodEnd: LocalDate;
  fees: Array<{
    id: string;
    name: string;
  }>;
}

export interface BillingTimelineFeeLane {
  feeId: string;
  feeName: string;
  billingType: "Postpaid" | "Prepaid";
  cadenceLabel: string;
  effectiveStart: LocalDate;
  effectiveEnd: LocalDate;
  occurrences: LocalDate[];
  compacted: boolean;
  totalOccurrences: number;
}

export interface ContractBillingTimelineModel {
  start: LocalDate;
  end: LocalDate;
  today: LocalDate;
  months: BillingTimelineMonth[];
  nextBillOn: LocalDate | null;
  reportMarkers: BillingTimelineReportMarker[];
  upcomingReportMarkers: BillingTimelineUpcomingReportMarker[];
  feeLanes: BillingTimelineFeeLane[];
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MAX_OCCURRENCES = 10_000;
const MAX_VISIBLE_OCCURRENCES = 48;

function asLocalDate(value: string): LocalDate | null {
  return parseBillingDateToIso(value) as LocalDate | null;
}

function parts(value: LocalDate): { year: number; month: number; day: number } {
  const [year, month, day] = value.split("-").map(Number);
  return { year, month, day };
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function localDate(year: number, month: number, day: number): LocalDate {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` as LocalDate;
}

function addMonthsClamped(value: LocalDate, months: number): LocalDate {
  const source = parts(value);
  const targetIndex = source.year * 12 + (source.month - 1) + months;
  const targetYear = Math.floor(targetIndex / 12);
  const targetMonth = (targetIndex % 12) + 1;
  return localDate(
    targetYear,
    targetMonth,
    Math.min(source.day, daysInMonth(targetYear, targetMonth)),
  );
}

function cadenceDate(
  anchor: LocalDate,
  occurrenceIndex: number,
  amount: number,
  unit: BillingTimelineUnit,
): LocalDate {
  const step = Math.max(1, amount) * occurrenceIndex;
  if (unit === "day") return addLocalDays(anchor, step);
  if (unit === "week") return addLocalDays(anchor, step * 7);
  if (unit === "year") return addMonthsClamped(anchor, step * 12);
  return addMonthsClamped(anchor, step);
}

function frequencyLabel(amount: number, unit: BillingTimelineUnit): string {
  const safeAmount = Math.max(1, amount);
  if (safeAmount === 1) return `Every ${unit}`;
  return `Every ${safeAmount} ${unit}s`;
}

function maxDate(left: LocalDate, right: LocalDate): LocalDate {
  return left > right ? left : right;
}

function minDate(left: LocalDate, right: LocalDate): LocalDate {
  return left < right ? left : right;
}

function sampleOccurrences(values: LocalDate[]): LocalDate[] {
  if (values.length <= MAX_VISIBLE_OCCURRENCES) return values;
  const sampled = Array.from({ length: MAX_VISIBLE_OCCURRENCES }, (_, index) => {
    const sourceIndex = Math.round((index * (values.length - 1)) / (MAX_VISIBLE_OCCURRENCES - 1));
    return values[sourceIndex];
  });
  return [...new Set(sampled)];
}

function buildOccurrences(
  anchor: LocalDate,
  start: LocalDate,
  end: LocalDate,
  amount: number,
  unit: BillingTimelineUnit,
): LocalDate[] {
  const values: LocalDate[] = [];
  for (let index = 0; index < MAX_OCCURRENCES; index += 1) {
    const candidate = cadenceDate(anchor, index, amount, unit);
    if (candidate > end) break;
    if (candidate >= start) values.push(candidate);
  }
  return values;
}

function buildMonths(start: LocalDate, end: LocalDate): BillingTimelineMonth[] {
  const startParts = parts(start);
  const endParts = parts(end);
  const months: BillingTimelineMonth[] = [];
  let year = startParts.year;
  let month = startParts.month;

  while (year < endParts.year || (year === endParts.year && month <= endParts.month)) {
    const monthStart = localDate(year, month, 1);
    const monthEnd = localDate(year, month, daysInMonth(year, month));
    const visibleStart = maxDate(monthStart, start);
    const visibleEnd = minDate(monthEnd, end);
    const first = parts(visibleStart);
    const firstDate = new Date(Date.UTC(first.year, first.month - 1, first.day));
    const mondayOffset = (8 - firstDate.getUTCDay()) % 7;
    let tick = addLocalDays(visibleStart, mondayOffset);
    const dayTicks: number[] = [];
    while (tick <= visibleEnd) {
      dayTicks.push(parts(tick).day);
      tick = addLocalDays(tick, 14);
    }

    months.push({
      key: `${year}-${String(month).padStart(2, "0")}`,
      year,
      month,
      label: MONTH_LABELS[month - 1],
      dayTicks,
    });

    month += 1;
    if (month === 13) {
      month = 1;
      year += 1;
    }
  }

  return months;
}

function reportBelongsToContract(
  report: BillingTimelineReportInput,
  contract: BillingTimelineContractInput,
): boolean {
  return report.contractId
    ? report.contractId === contract.id
    : report.contractNumber === contract.contractNumber;
}

export function currentLocalDate(now: Date = new Date()): LocalDate {
  return localDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function buildContractBillingTimeline({
  contract,
  fees,
  reports,
  today,
}: {
  contract: BillingTimelineContractInput;
  fees: BillingTimelineFeeInput[];
  reports: BillingTimelineReportInput[];
  today: LocalDate;
}): ContractBillingTimelineModel | null {
  const start = asLocalDate(contract.startDate);
  const end = asLocalDate(contract.endDate);
  if (!start || !end || start > end) return null;

  const markerMap = new Map<LocalDate, BillingTimelineReportMarker["reports"]>();
  for (const report of reports) {
    if (!reportBelongsToContract(report, contract)) continue;
    if (report.status !== "Draft" && report.status !== "Approved") continue;
    const date = asLocalDate(report.generatedOn);
    if (!date || date < start || date > end || date > today) continue;
    const billingCycleStart = report.billingCycleStart
      ? asLocalDate(report.billingCycleStart)
      : null;
    const billingCycleEnd = report.billingCycleEnd ? asLocalDate(report.billingCycleEnd) : null;
    const approvedOn = report.approval?.approvedAt ? asLocalDate(report.approval.approvedAt) : null;
    const markerReports = markerMap.get(date) ?? [];
    markerReports.push({
      id: report.id,
      billId: report.billId,
      status: report.status,
      fees: report.fees ?? [],
      ...(billingCycleStart ? { billingCycleStart } : {}),
      ...(billingCycleEnd ? { billingCycleEnd } : {}),
      ...(report.netPayable === undefined ? {} : { netPayable: report.netPayable }),
      ...(report.currency ? { currency: report.currency } : {}),
      ...(report.status === "Approved"
        ? {
            ...(approvedOn ? { approvedOn } : {}),
            ...(report.approval?.approvedBy ? { approvedBy: report.approval.approvedBy } : {}),
          }
        : {}),
    });
    markerMap.set(date, markerReports);
  }

  const reportMarkers = [...markerMap.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, markerReports]) => {
      markerReports.sort((left, right) => {
        if (left.status !== right.status) return left.status === "Approved" ? -1 : 1;
        return left.billId.localeCompare(right.billId);
      });
      return {
        date,
        reports: markerReports,
        approvedCount: markerReports.filter((report) => report.status === "Approved").length,
        draftCount: markerReports.filter((report) => report.status === "Draft").length,
      };
    });

  const feeLanes = fees.flatMap<BillingTimelineFeeLane>((fee) => {
    const feeStart = fee.durationMode === "date" ? asLocalDate(fee.durationStart) : start;
    const feeEnd = fee.durationMode === "date" ? asLocalDate(fee.durationEnd) : end;
    if (!feeStart || !feeEnd) return [];
    const effectiveStart = maxDate(start, feeStart);
    const effectiveEnd = minDate(end, feeEnd);
    if (effectiveStart > effectiveEnd) return [];

    const firstPeriodEnd = fee.firstBillingPeriodEndDate
      ? asLocalDate(fee.firstBillingPeriodEndDate)
      : null;
    // FBPED is the inclusive end of the initial billing period, not a bill
    // date. The following billing cycle starts on the next calendar day, so
    // calendar-aligned fees recur together (for example, 30 Jun → 1 Jul → 1
    // Aug) even when their fee-duration start dates differ.
    const firstRecurringDate = firstPeriodEnd ? addLocalDays(firstPeriodEnd, 1) : effectiveStart;
    const anchor = firstRecurringDate >= effectiveStart ? firstRecurringDate : effectiveStart;
    const allOccurrences = buildOccurrences(
      anchor,
      effectiveStart,
      effectiveEnd,
      fee.billingCycleAmount,
      fee.billingCycleUnit,
    );

    return [
      {
        feeId: fee.id,
        feeName: fee.feeName,
        billingType: fee.billingType,
        cadenceLabel: frequencyLabel(fee.billingCycleAmount, fee.billingCycleUnit),
        effectiveStart,
        effectiveEnd,
        occurrences: sampleOccurrences(allOccurrences),
        compacted: allOccurrences.length > MAX_VISIBLE_OCCURRENCES,
        totalOccurrences: allOccurrences.length,
      },
    ];
  });

  const canHaveNextBill = contract.status === "Active" || contract.status === "Scheduled";
  const upcomingReportMap = new Map<LocalDate, BillingTimelineUpcomingReportMarker>();
  if (canHaveNextBill) {
    for (const lane of feeLanes) {
      const fee = fees.find((candidate) => candidate.id === lane.feeId);
      if (!fee) continue;
      for (const date of lane.occurrences) {
        if (date <= today) continue;
        const feePeriodStart =
          lane.billingType === "Postpaid"
            ? maxDate(
                lane.effectiveStart,
                cadenceDate(date, -1, fee.billingCycleAmount, fee.billingCycleUnit),
              )
            : date;
        const feePeriodEnd =
          lane.billingType === "Postpaid"
            ? addLocalDays(date, -1)
            : minDate(
                lane.effectiveEnd,
                addLocalDays(
                  cadenceDate(date, 1, fee.billingCycleAmount, fee.billingCycleUnit),
                  -1,
                ),
              );
        const marker = upcomingReportMap.get(date);
        if (marker) {
          marker.fees.push({ id: lane.feeId, name: lane.feeName });
          marker.periodStart = minDate(marker.periodStart, feePeriodStart);
          marker.periodEnd = maxDate(marker.periodEnd, feePeriodEnd);
        } else {
          upcomingReportMap.set(date, {
            date,
            periodStart: feePeriodStart,
            periodEnd: feePeriodEnd,
            fees: [{ id: lane.feeId, name: lane.feeName }],
          });
        }
      }
    }
  }
  const upcomingReportMarkers = [...upcomingReportMap.values()].sort((left, right) =>
    left.date.localeCompare(right.date),
  );

  const nextBillOn = canHaveNextBill
    ? (feeLanes
        .flatMap((lane) => {
          const fee = fees.find((candidate) => candidate.id === lane.feeId);
          if (!fee) return [];
          const firstPeriodEnd = fee.firstBillingPeriodEndDate
            ? asLocalDate(fee.firstBillingPeriodEndDate)
            : null;
          const firstRecurringDate = firstPeriodEnd
            ? addLocalDays(firstPeriodEnd, 1)
            : lane.effectiveStart;
          const occurrences = buildOccurrences(
            firstRecurringDate < lane.effectiveStart ? lane.effectiveStart : firstRecurringDate,
            lane.effectiveStart,
            lane.effectiveEnd,
            fee.billingCycleAmount,
            fee.billingCycleUnit,
          );
          const next = occurrences.find((date) => date >= today);
          return next ? [next] : [];
        })
        .sort()[0] ?? null)
    : null;

  return {
    start,
    end,
    today,
    months: buildMonths(start, end),
    nextBillOn,
    reportMarkers,
    upcomingReportMarkers,
    feeLanes,
  };
}
