import { isLocalDate, isValidTimeZone } from "@/lib/dateTime";
import type { BillingCycleUnit } from "../feeBillingPeriod";
import { addBillingCycleClamped } from "../feeBillingPeriod";
import type { IanaTimeZone, LocalDate } from "@/types/dateTime";

export interface CalendarCadenceInput {
  count: number;
  unit: BillingCycleUnit;
}

export interface CanonicalScheduleRef {
  id: string;
  version: number;
  timeZone: IanaTimeZone;
  anchorDate: LocalDate;
  cadence: CalendarCadenceInput;
}

export interface DateRange {
  start: LocalDate;
  endExclusive: LocalDate;
}

export interface ControlPeriod {
  id: string;
  ordinal: number;
  bounds: DateRange;
  scheduleRef: CanonicalScheduleRef;
}

export type ScheduleErrorCode = "INVALID_SCHEDULE" | "INVALID_RANGE" | "INCOMPATIBLE_PERIOD";

export class GroupedControlScheduleError extends Error {
  constructor(
    public readonly code: ScheduleErrorCode,
    message: string,
  ) {
    super(message);
  }
}

function assertSchedule(schedule: CanonicalScheduleRef): void {
  if (
    !schedule.id ||
    !Number.isInteger(schedule.version) ||
    schedule.version < 1 ||
    !isValidTimeZone(schedule.timeZone) ||
    !isLocalDate(schedule.anchorDate) ||
    !Number.isInteger(schedule.cadence.count) ||
    schedule.cadence.count < 1
  ) {
    throw new GroupedControlScheduleError("INVALID_SCHEDULE", "Invalid canonical schedule.");
  }
}

/** Adds from the immutable anchor, so Jan-31 monthly periods never drift after February. */
export function boundaryAt(schedule: CanonicalScheduleRef, ordinal: number): LocalDate {
  assertSchedule(schedule);
  if (!Number.isInteger(ordinal) || ordinal < 0) {
    throw new GroupedControlScheduleError("INVALID_RANGE", "Ordinal must be non-negative.");
  }
  if (ordinal === 0) return schedule.anchorDate;
  return addBillingCycleClamped(
    schedule.anchorDate,
    schedule.cadence.count * ordinal,
    schedule.cadence.unit,
  );
}

export function expandBillingCycles(
  schedule: CanonicalScheduleRef,
  startOrdinal: number,
  count: number,
): ControlPeriod[] {
  assertSchedule(schedule);
  if (
    !Number.isInteger(startOrdinal) ||
    startOrdinal < 0 ||
    !Number.isInteger(count) ||
    count < 0
  ) {
    throw new GroupedControlScheduleError("INVALID_RANGE", "Period range is invalid.");
  }
  return Array.from({ length: count }, (_, offset) => {
    const ordinal = startOrdinal + offset;
    return {
      id: `${schedule.id}:v${schedule.version}:${ordinal}`,
      ordinal,
      bounds: {
        start: boundaryAt(schedule, ordinal),
        endExclusive: boundaryAt(schedule, ordinal + 1),
      },
      scheduleRef: schedule,
    };
  });
}

export function expandControlPeriods(
  schedule: CanonicalScheduleRef,
  controlCadence: CalendarCadenceInput,
  startOrdinal: number,
  count: number,
): ControlPeriod[] {
  const controlSchedule: CanonicalScheduleRef = {
    ...schedule,
    id: `${schedule.id}:control:${controlCadence.count}-${controlCadence.unit}`,
    cadence: controlCadence,
  };
  return expandBillingCycles(controlSchedule, startOrdinal, count);
}

export function assertPeriodCompatibility(
  billingCadence: CalendarCadenceInput,
  controlCadence: CalendarCadenceInput,
  billingType: "Prepaid" | "Postpaid",
): number {
  if (
    !Number.isInteger(billingCadence.count) ||
    billingCadence.count < 1 ||
    !Number.isInteger(controlCadence.count) ||
    controlCadence.count < 1
  ) {
    throw new GroupedControlScheduleError("INCOMPATIBLE_PERIOD", "Cadences must be positive.");
  }
  const toDays = (cadence: CalendarCadenceInput) =>
    cadence.unit === "day" ? cadence.count : cadence.unit === "week" ? cadence.count * 7 : null;
  const billingDays = toDays(billingCadence);
  const controlDays = toDays(controlCadence);
  const toMonths = (cadence: CalendarCadenceInput) =>
    cadence.unit === "month" ? cadence.count : cadence.unit === "year" ? cadence.count * 12 : null;
  const billingMonths = toMonths(billingCadence);
  const controlMonths = toMonths(controlCadence);
  const billingUnits = billingDays ?? billingMonths;
  const controlUnits = controlDays ?? controlMonths;
  const sameFamily = (billingDays !== null) === (controlDays !== null);
  if (!sameFamily || !billingUnits || !controlUnits) {
    throw new GroupedControlScheduleError(
      "INCOMPATIBLE_PERIOD",
      "Cadences use incompatible units.",
    );
  }
  const dividend = billingType === "Prepaid" ? billingUnits : controlUnits;
  const divisor = billingType === "Prepaid" ? controlUnits : billingUnits;
  if (dividend % divisor !== 0) {
    throw new GroupedControlScheduleError(
      "INCOMPATIBLE_PERIOD",
      billingType === "Prepaid"
        ? "A prepaid control period must divide the billing cycle exactly."
        : "A postpaid control period must be a whole multiple of the billing cycle.",
    );
  }
  return dividend / divisor;
}
