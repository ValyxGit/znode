import type { BillingCycleUnit, FirstBillingPeriodEndRule } from '../feeBillingPeriod';

export type ContractBillingType = 'Prepaid' | 'Postpaid';

export interface ExactMoney {
  currency: string;
  /** Signed integer string in the currency's minor unit. */
  minorUnits: string;
  /** Currency metadata snapshot. INR/USD/EUR use 2, JPY uses 0, KWD uses 3. */
  minorUnitScale: number;
}

export interface CalendarCadence {
  count: number;
  unit: BillingCycleUnit;
}

export interface BillingScheduleSnapshot {
  cycle: CalendarCadence;
  /** Stable local identity used by the Phase 1 prototype. */
  key: string;
  firstPeriodEndDate?: string;
  firstPeriodEndRule?: FirstBillingPeriodEndRule;
  durationStart: string;
}

export type FeeGroupControlStatus =
  | 'Pending'
  | 'WaitingForActiveFee'
  | 'Activating'
  | 'Active'
  | 'Deactivating'
  | 'Inactive'
  | 'ActivationFailed'
  | 'DeactivationFailed'
  | 'ResultUnknown';

interface FeeGroupControlBase {
  id: string;
  version: number;
  feeIds: string[];
  billingType: ContractBillingType;
  amount: ExactMoney;
  schedule: BillingScheduleSnapshot;
  status: FeeGroupControlStatus;
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface MinimumGuarantee extends FeeGroupControlBase {
  kind: 'minimum_guarantee';
  period: CalendarCadence;
}

export interface MaximumCap extends FeeGroupControlBase {
  kind: 'maximum_cap';
  period: { kind: 'billing_cycle' };
}

export type FeeGroupControl = MinimumGuarantee | MaximumCap;

export interface ContractLimits {
  minimum?: ExactMoney;
  maximum?: ExactMoney;
}

export interface ContractDiscountSummary {
  kind: 'Pre-Tax' | 'Post-Tax';
  summary: string;
}

export interface LegacyContractFeeLimit {
  label: string;
  detail?: string;
  min?: string;
  max?: string;
}

export interface ContractControls {
  autoRenew?: boolean;
  discounts?: ContractDiscountSummary[];
  contractLimits?: ContractLimits;
  minimumGuarantees?: MinimumGuarantee[];
  maximumCaps?: MaximumCap[];
  /** Read-only migration source. New writes use contractLimits/MG/Cap. */
  feeLimits?: LegacyContractFeeLimit[];
}

export interface FeeGroupCandidate {
  id: string;
  name: string;
  productName: string;
  billingType: ContractBillingType;
  billingCycleAmount: number;
  billingCycleUnit: BillingCycleUnit;
  durationStart: string;
  firstBillingPeriodEndDate?: string;
  firstBillingPeriodEndRule?: FirstBillingPeriodEndRule;
  hasEstimates: boolean;
}

export type FeeGroupControlKind = FeeGroupControl['kind'];
