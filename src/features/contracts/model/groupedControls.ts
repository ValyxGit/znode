import type {
  BillingScheduleSnapshot,
  CalendarCadence,
  ContractControls,
  ExactMoney,
  FeeGroupCandidate,
  FeeGroupControl,
  FeeGroupControlKind,
} from "../controls";

const ACTIVE_MEMBERSHIP_STATUSES = new Set<FeeGroupControl["status"]>([
  "Pending",
  "WaitingForActiveFee",
  "Activating",
  "Active",
  "Deactivating",
  "ActivationFailed",
  "DeactivationFailed",
  "ResultUnknown",
]);

export interface FeeEligibility {
  fee: FeeGroupCandidate;
  eligible: boolean;
  reason?: string;
}

export interface FeeEligibilityGroup {
  key: string;
  cycleLabel: string;
  anchorLabel: string;
  billingType: FeeGroupCandidate["billingType"];
  items: FeeEligibility[];
}

export function currencyMinorUnitScale(currency: string): number {
  if (currency === "JPY" || currency === "KRW") return 0;
  if (currency === "BHD" || currency === "JOD" || currency === "KWD" || currency === "OMR") {
    return 3;
  }
  return 2;
}

export function parseExactMoney(input: string, currency: string): ExactMoney | null {
  const scale = currencyMinorUnitScale(currency);
  const normalized = input.trim().replace(/,/g, "");
  const match = normalized.match(/^([0-9]+)(?:\.([0-9]+))?$/);
  if (!match) return null;
  const fraction = match[2] ?? "";
  if (fraction.length > scale) return null;
  const whole = BigInt(match[1]);
  const factor = BigInt(10 ** scale);
  const paddedFraction = scale === 0 ? "" : fraction.padEnd(scale, "0");
  const minorUnits = whole * factor + BigInt(paddedFraction || "0");
  if (minorUnits <= BigInt(0)) return null;
  return { currency, minorUnits: minorUnits.toString(), minorUnitScale: scale };
}

export function exactMoneyToInput(money?: ExactMoney): string {
  if (!money) return "";
  const negative = money.minorUnits.startsWith("-");
  const digits = money.minorUnits.replace("-", "").padStart(money.minorUnitScale + 1, "0");
  if (money.minorUnitScale === 0) return `${negative ? "-" : ""}${digits}`;
  const split = digits.length - money.minorUnitScale;
  return `${negative ? "-" : ""}${digits.slice(0, split)}.${digits.slice(split)}`;
}

export function formatExactMoney(money: ExactMoney, locale = "en-IN"): string {
  const minorUnits = BigInt(money.minorUnits);
  const negative = minorUnits < BigInt(0);
  const absolute = negative ? -minorUnits : minorUnits;
  const factor = BigInt(10) ** BigInt(money.minorUnitScale);
  const whole = absolute / factor;
  const fraction = (absolute % factor).toString().padStart(money.minorUnitScale, "0");
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: money.currency,
    minimumFractionDigits: money.minorUnitScale,
    maximumFractionDigits: money.minorUnitScale,
  });
  const signedWhole = negative ? (whole === BigInt(0) ? BigInt(-1) : -whole) : whole;
  const parts = formatter.formatToParts(signedWhole);
  return parts
    .map((part) => {
      if (part.type === "integer" && negative && whole === BigInt(0)) return "0";
      if (part.type === "fraction") return fraction;
      return part.value;
    })
    .join("");
}

export function feeScheduleSnapshot(fee: FeeGroupCandidate): BillingScheduleSnapshot {
  const anchor = fee.firstBillingPeriodEndDate
    ? `date:${fee.firstBillingPeriodEndDate}`
    : fee.firstBillingPeriodEndRule
      ? `rule:${fee.firstBillingPeriodEndRule}`
      : `start:${fee.durationStart}`;
  return {
    cycle: { count: fee.billingCycleAmount, unit: fee.billingCycleUnit },
    key: `${fee.billingCycleAmount}:${fee.billingCycleUnit}:${anchor}`,
    firstPeriodEndDate: fee.firstBillingPeriodEndDate,
    firstPeriodEndRule: fee.firstBillingPeriodEndRule,
    durationStart: fee.durationStart,
  };
}

export function formatCadence(cadence: CalendarCadence): string {
  const unit = cadence.count === 1 ? cadence.unit : `${cadence.unit}s`;
  return `${cadence.count} ${unit}`;
}

export function billingAnchorLabel(fee: FeeGroupCandidate): string {
  if (fee.firstBillingPeriodEndDate) return `first period ends ${fee.firstBillingPeriodEndDate}`;
  if (fee.firstBillingPeriodEndRule) {
    return fee.firstBillingPeriodEndRule.replaceAll("-", " ");
  }
  return `starts ${fee.durationStart}`;
}

export function feeCompatibilityKey(fee: FeeGroupCandidate, kind: FeeGroupControlKind): string {
  const scheduleKey =
    kind === "minimum_guarantee"
      ? `${fee.billingCycleAmount}:${fee.billingCycleUnit}`
      : feeScheduleSnapshot(fee).key;
  return `${scheduleKey}:${fee.billingType}`;
}

const CADENCE_SORT_WEIGHT: Record<CalendarCadence["unit"], number> = {
  day: 1,
  week: 7,
  month: 31,
  year: 366,
};

export function groupFeeEligibility(
  items: readonly FeeEligibility[],
  kind: FeeGroupControlKind,
  lockedFeeId?: string,
): FeeEligibilityGroup[] {
  const lockedFee = lockedFeeId
    ? items.find((item) => item.fee.id === lockedFeeId)?.fee
    : undefined;
  const lockedKey = lockedFee ? feeCompatibilityKey(lockedFee, kind) : null;
  const grouped = new Map<string, FeeEligibilityGroup>();

  for (const item of items) {
    const key = feeCompatibilityKey(item.fee, kind);
    if (lockedKey && key !== lockedKey) continue;
    const existing = grouped.get(key);
    if (existing) {
      existing.items.push(item);
      continue;
    }
    grouped.set(key, {
      key,
      cycleLabel: `Every ${formatCadence({
        count: item.fee.billingCycleAmount,
        unit: item.fee.billingCycleUnit,
      })}`,
      anchorLabel: billingAnchorLabel(item.fee),
      billingType: item.fee.billingType,
      items: [item],
    });
  }

  return [...grouped.values()]
    .map((group) => ({
      ...group,
      items: [...group.items].sort((left, right) => left.fee.name.localeCompare(right.fee.name)),
    }))
    .sort((left, right) => {
      const leftFee = left.items[0].fee;
      const rightFee = right.items[0].fee;
      const cadenceDifference =
        leftFee.billingCycleAmount * CADENCE_SORT_WEIGHT[leftFee.billingCycleUnit] -
        rightFee.billingCycleAmount * CADENCE_SORT_WEIGHT[rightFee.billingCycleUnit];
      if (cadenceDifference !== 0) return cadenceDifference;
      if (left.billingType !== right.billingType) return left.billingType === "Prepaid" ? -1 : 1;
      return left.key.localeCompare(right.key);
    });
}

function controlsForKind(controls: readonly FeeGroupControl[], kind: FeeGroupControlKind) {
  return controls.filter((control) => control.kind === kind);
}

export function evaluateFeeEligibility({
  fees,
  kind,
  controls,
  selectedFeeIds,
  editingControlId,
}: {
  fees: readonly FeeGroupCandidate[];
  kind: FeeGroupControlKind;
  controls: readonly FeeGroupControl[];
  selectedFeeIds: readonly string[];
  editingControlId?: string;
}): FeeEligibility[] {
  const selected = fees.find((fee) => fee.id === selectedFeeIds[0]);
  const lockedSchedule = selected ? feeScheduleSnapshot(selected) : null;
  const occupied = new Set(
    controlsForKind(controls, kind)
      .filter(
        (control) =>
          control.id !== editingControlId && ACTIVE_MEMBERSHIP_STATUSES.has(control.status),
      )
      .flatMap((control) => control.feeIds),
  );

  return fees.map((fee) => {
    if (occupied.has(fee.id)) {
      return {
        fee,
        eligible: false,
        reason:
          kind === "minimum_guarantee"
            ? "Already used in another minimum guarantee."
            : "Already included in another Maximum Charge.",
      };
    }
    if (!selected || fee.id === selected.id) return { fee, eligible: true };
    if (fee.billingType !== selected.billingType) {
      return {
        fee,
        eligible: false,
        reason:
          kind === "minimum_guarantee"
            ? `${fee.billingType} fee — this guarantee is ${selected.billingType.toLowerCase()}.`
            : `Only ${selected.billingType.toLowerCase()} fees can be added to this Maximum Charge.`,
      };
    }
    if (
      fee.billingCycleAmount !== selected.billingCycleAmount ||
      fee.billingCycleUnit !== selected.billingCycleUnit
    ) {
      return {
        fee,
        eligible: false,
        reason: `Billing cycle differs — every ${formatCadence(lockedSchedule!.cycle)} required.`,
      };
    }
    if (kind === "maximum_cap" && feeScheduleSnapshot(fee).key !== lockedSchedule!.key) {
      return {
        fee,
        eligible: false,
        reason: `Billing dates differ — ${billingAnchorLabel(selected)} required.`,
      };
    }
    return { fee, eligible: true };
  });
}

function divisors(value: number): number[] {
  const output: number[] = [];
  for (let candidate = 1; candidate <= value; candidate += 1) {
    if (value % candidate === 0) output.push(candidate);
  }
  return output;
}

export function validMinimumGuaranteePeriods(fee: FeeGroupCandidate): CalendarCadence[] {
  const { billingCycleAmount: count, billingCycleUnit: unit, billingType } = fee;
  if (billingType === "Postpaid") {
    return [1, 2, 3, 4].map((multiple) => ({ count: count * multiple, unit }));
  }
  if (unit === "year") {
    return divisors(count * 12).map((months) => ({ count: months, unit: "month" as const }));
  }
  return divisors(count).map((periodCount) => ({ count: periodCount, unit }));
}

export function sameCadence(left: CalendarCadence, right: CalendarCadence): boolean {
  return left.count === right.count && left.unit === right.unit;
}

function groupedControls(controls?: ContractControls): FeeGroupControl[] {
  return [...(controls?.minimumGuarantees ?? []), ...(controls?.maximumCaps ?? [])];
}

export function buildFeeGroupAuditMessages({
  before,
  after,
  fees,
  actorName,
}: {
  before?: ContractControls;
  after: ContractControls;
  fees: readonly FeeGroupCandidate[];
  actorName: string;
}): string[] {
  const previous = new Map(groupedControls(before).map((control) => [control.id, control]));
  const next = new Map(groupedControls(after).map((control) => [control.id, control]));
  const messages: string[] = [];
  const describe = (control: FeeGroupControl) => {
    const noun = control.kind === "minimum_guarantee" ? "Minimum guarantee" : "Maximum charge";
    const feeNames = control.feeIds
      .map((feeId) => fees.find((fee) => fee.id === feeId)?.name ?? "unavailable fee")
      .join(", ");
    return `${noun} ${formatExactMoney(control.amount)} for ${feeNames}`;
  };

  for (const control of next.values()) {
    const prior = previous.get(control.id);
    if (!prior) {
      messages.push(`${describe(control)} saved as Pending by ${actorName}.`);
    } else if (JSON.stringify(prior) !== JSON.stringify(control)) {
      messages.push(`${describe(control)} updated by ${actorName}.`);
    }
  }
  for (const control of previous.values()) {
    if (!next.has(control.id)) {
      messages.push(`${describe(control)} deleted by ${actorName}.`);
    }
  }
  return messages;
}
