import type { ContractBillingType, ExactMoney } from "../controls";

export interface AppliedFeeBaseSnapshot {
  feeId: string;
  feeVersion: number;
  pricingSnapshotVersion: number;
  grossPreTaxAmount: ExactMoney;
  feeLimitAdjustment: ExactMoney;
  preTaxDiscountAmount: ExactMoney;
  eligiblePreTaxAmount: ExactMoney;
  usageIds: string[];
}

export type CalculationRelation = "below" | "equal" | "above";
export type GroupedControlCalculationKind = "MgOverage" | "MgDeficit" | "CapTrueDown";

export interface GroupedControlCalculationResult {
  eligibleUsageAmount: ExactMoney;
  thresholdAmount: ExactMoney;
  relation: CalculationRelation;
  adjustmentAmount: ExactMoney;
  adjustmentKind: GroupedControlCalculationKind | null;
  feeBases: AppliedFeeBaseSnapshot[];
}

export type CalculationErrorCode =
  "EMPTY_FEE_BASE" | "INVALID_MONEY" | "MONEY_MISMATCH" | "INVALID_FEE_BASE" | "DUPLICATE_FEE";

export class GroupedControlCalculationError extends Error {
  constructor(
    public readonly code: CalculationErrorCode,
    message: string,
  ) {
    super(message);
  }
}

function units(money: ExactMoney): bigint {
  if (
    !/^-?\d+$/.test(money.minorUnits) ||
    !Number.isInteger(money.minorUnitScale) ||
    money.minorUnitScale < 0 ||
    !money.currency
  ) {
    throw new GroupedControlCalculationError(
      "INVALID_MONEY",
      "Money must use integer minor units.",
    );
  }
  return BigInt(money.minorUnits);
}

function assertSameMoney(left: ExactMoney, right: ExactMoney): void {
  if (left.currency !== right.currency || left.minorUnitScale !== right.minorUnitScale) {
    throw new GroupedControlCalculationError(
      "MONEY_MISMATCH",
      "Currency and minor-unit scale must match.",
    );
  }
}

function moneyLike(reference: ExactMoney, value: bigint): ExactMoney {
  return { ...reference, minorUnits: value.toString() };
}

export function aggregateEligibleUsage(feeBases: readonly AppliedFeeBaseSnapshot[]): ExactMoney {
  if (feeBases.length === 0) {
    throw new GroupedControlCalculationError("EMPTY_FEE_BASE", "At least one fee is required.");
  }
  const reference = feeBases[0]!.eligiblePreTaxAmount;
  let total = BigInt(0);
  const seenFeeIds = new Set<string>();
  for (const fee of feeBases) {
    if (seenFeeIds.has(fee.feeId)) {
      throw new GroupedControlCalculationError(
        "DUPLICATE_FEE",
        `Fee ${fee.feeId} appears more than once.`,
      );
    }
    seenFeeIds.add(fee.feeId);
    for (const amount of [
      fee.grossPreTaxAmount,
      fee.feeLimitAdjustment,
      fee.preTaxDiscountAmount,
      fee.eligiblePreTaxAmount,
    ]) {
      assertSameMoney(reference, amount);
    }
    const expected =
      units(fee.grossPreTaxAmount) +
      units(fee.feeLimitAdjustment) -
      units(fee.preTaxDiscountAmount);
    if (
      !fee.feeId ||
      !Number.isInteger(fee.feeVersion) ||
      fee.feeVersion < 1 ||
      !Number.isInteger(fee.pricingSnapshotVersion) ||
      fee.pricingSnapshotVersion < 1 ||
      units(fee.grossPreTaxAmount) < BigInt(0) ||
      units(fee.preTaxDiscountAmount) < BigInt(0) ||
      units(fee.eligiblePreTaxAmount) < BigInt(0) ||
      expected !== units(fee.eligiblePreTaxAmount)
    ) {
      throw new GroupedControlCalculationError(
        "INVALID_FEE_BASE",
        `Fee ${fee.feeId} does not reconcile to its frozen eligible amount.`,
      );
    }
    total += units(fee.eligiblePreTaxAmount);
  }
  return moneyLike(reference, total);
}

function assertPositiveThreshold(thresholdAmount: ExactMoney): void {
  if (units(thresholdAmount) <= BigInt(0)) {
    throw new GroupedControlCalculationError(
      "INVALID_MONEY",
      "A grouped-control threshold must be positive.",
    );
  }
}

function stableFeeBases(feeBases: readonly AppliedFeeBaseSnapshot[]): AppliedFeeBaseSnapshot[] {
  return [...feeBases].sort((left, right) => left.feeId.localeCompare(right.feeId));
}

function compare(base: bigint, threshold: bigint): CalculationRelation {
  return base < threshold ? "below" : base > threshold ? "above" : "equal";
}

export function calculateMinimumGuarantee({
  billingType,
  thresholdAmount,
  feeBases,
}: {
  billingType: ContractBillingType;
  thresholdAmount: ExactMoney;
  feeBases: readonly AppliedFeeBaseSnapshot[];
}): GroupedControlCalculationResult {
  const eligibleUsageAmount = aggregateEligibleUsage(feeBases);
  assertSameMoney(eligibleUsageAmount, thresholdAmount);
  assertPositiveThreshold(thresholdAmount);
  const base = units(eligibleUsageAmount);
  const threshold = units(thresholdAmount);
  const relation = compare(base, threshold);
  const adjustment =
    billingType === "Prepaid"
      ? base > threshold
        ? base - threshold
        : BigInt(0)
      : base < threshold
        ? threshold - base
        : BigInt(0);
  return {
    eligibleUsageAmount,
    thresholdAmount,
    relation,
    adjustmentAmount: moneyLike(thresholdAmount, adjustment),
    adjustmentKind:
      adjustment === BigInt(0) ? null : billingType === "Prepaid" ? "MgOverage" : "MgDeficit",
    feeBases: stableFeeBases(feeBases),
  };
}

export function calculateMaximumCap({
  thresholdAmount,
  feeBases,
}: {
  thresholdAmount: ExactMoney;
  feeBases: readonly AppliedFeeBaseSnapshot[];
}): GroupedControlCalculationResult {
  const eligibleUsageAmount = aggregateEligibleUsage(feeBases);
  assertSameMoney(eligibleUsageAmount, thresholdAmount);
  assertPositiveThreshold(thresholdAmount);
  const base = units(eligibleUsageAmount);
  const threshold = units(thresholdAmount);
  const relation = compare(base, threshold);
  const adjustment = base > threshold ? -(base - threshold) : BigInt(0);
  return {
    eligibleUsageAmount,
    thresholdAmount,
    relation,
    adjustmentAmount: moneyLike(thresholdAmount, adjustment),
    adjustmentKind: adjustment === BigInt(0) ? null : "CapTrueDown",
    feeBases: stableFeeBases(feeBases),
  };
}

export function calculateIndependentControls({
  feeBases,
  minimumGuarantee,
  maximumCap,
}: {
  feeBases: readonly AppliedFeeBaseSnapshot[];
  minimumGuarantee?: { billingType: ContractBillingType; thresholdAmount: ExactMoney };
  maximumCap?: { thresholdAmount: ExactMoney };
}): {
  minimumGuarantee?: GroupedControlCalculationResult;
  maximumCap?: GroupedControlCalculationResult;
} {
  return {
    ...(minimumGuarantee && {
      minimumGuarantee: calculateMinimumGuarantee({ ...minimumGuarantee, feeBases }),
    }),
    ...(maximumCap && { maximumCap: calculateMaximumCap({ ...maximumCap, feeBases }) }),
  };
}
