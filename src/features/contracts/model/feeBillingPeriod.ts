import { addLocalDays, isLocalDate } from "@/lib/dateTime";
import type { LocalDate } from "@/types/dateTime";

export type BillingCycleUnit = "day" | "week" | "month" | "year";

export type FirstBillingPeriodEndRule =
  "calendar-month-end" | "calendar-quarter-end" | "calendar-half-year-end" | "calendar-year-end";

type DateParts = { year: number; month: number; day: number };

function parts(value: LocalDate): DateParts {
  const [year, month, day] = value.split("-").map(Number);
  return { year: year!, month: month!, day: day! };
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function localDate(year: number, month: number, day: number): LocalDate {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` as LocalDate;
}

function addMonthsClamped(value: LocalDate, months: number): LocalDate {
  const source = parts(value);
  const targetIndex = source.year * 12 + source.month - 1 + months;
  const targetYear = Math.floor(targetIndex / 12);
  const targetMonth = (targetIndex % 12) + 1;
  return localDate(
    targetYear,
    targetMonth,
    Math.min(source.day, daysInMonth(targetYear, targetMonth)),
  );
}

export function calendarAlignmentForCycle(
  amount: number,
  unit: BillingCycleUnit,
): FirstBillingPeriodEndRule | null {
  if (unit === "month" && amount === 1) return "calendar-month-end";
  if (unit === "month" && amount === 3) return "calendar-quarter-end";
  if (unit === "month" && amount === 6) return "calendar-half-year-end";
  if (unit === "year" && amount === 1) return "calendar-year-end";
  return null;
}

export function endOfLogicalBillingPeriod(
  start: LocalDate,
  rule: FirstBillingPeriodEndRule,
): LocalDate {
  const { year, month } = parts(start);
  if (rule === "calendar-year-end") return localDate(year, 12, 31);

  const endMonth =
    rule === "calendar-month-end"
      ? month
      : rule === "calendar-quarter-end"
        ? Math.floor((month - 1) / 3) * 3 + 3
        : Math.floor((month - 1) / 6) * 6 + 6;
  return localDate(year, endMonth, daysInMonth(year, endMonth));
}

export function addBillingCycleClamped(
  start: LocalDate,
  amount: number,
  unit: BillingCycleUnit,
): LocalDate {
  const safeAmount = Math.max(1, Math.trunc(amount));
  if (unit === "day") return addLocalDays(start, safeAmount);
  if (unit === "week") return addLocalDays(start, safeAmount * 7);
  if (unit === "month") return addMonthsClamped(start, safeAmount);
  return addMonthsClamped(start, safeAmount * 12);
}

export function firstBillingPeriodBounds(
  start: string,
  amount: number,
  unit: BillingCycleUnit,
): { min: LocalDate; max: LocalDate } | null {
  if (!isLocalDate(start)) return null;
  return {
    min: start,
    max: addBillingCycleClamped(start, amount, unit),
  };
}

export function validateFirstBillingPeriodEnd(
  value: string,
  bounds: { min: LocalDate; max: LocalDate } | null,
): "invalid" | "before-start" | "after-cycle" | null {
  if (!value) return null;
  if (!isLocalDate(value) || !bounds) return "invalid";
  if (value < bounds.min) return "before-start";
  if (value > bounds.max) return "after-cycle";
  return null;
}

export function resolveFirstBillingPeriodEndOnActivation({
  existingDate,
  rule,
  feeStart,
}: {
  existingDate?: string;
  rule?: FirstBillingPeriodEndRule;
  feeStart: string;
}): string | undefined {
  if (existingDate) return existingDate;
  if (!rule || !isLocalDate(feeStart)) return undefined;
  return endOfLogicalBillingPeriod(feeStart, rule);
}
