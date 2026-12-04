import type { ExactMoney } from '../../contracts/controls';
import type { LocalDate } from '@/types/dateTime';

export type BillingReportStatus = 'Draft' | 'Approved' | 'Rejected' | 'Inactive' | 'Voided';

export type BillingReportFeeKind = 'PrepaidOverage' | 'Other';

export type BillingReportGroupedControlLineKind =
  'MgUpfront' | 'MgOverage' | 'MgFeeOverage' | 'MgDeficit' | 'CapTrueDown';

export type GroupedControlAdjustmentKind =
  | 'MgUpfront'
  | 'MgOverage'
  | 'MgDeficit'
  | 'EstimateRefund'
  | 'ActivationProration'
  | 'DeactivationSettlement'
  | 'CapTrueDown';

export interface GroupedControlPeriodSnapshot {
  id: string;
  start: LocalDate;
  endExclusive: LocalDate;
  scheduleId: string;
  scheduleVersion: number;
  timeZone: string;
}

export interface GroupedControlFeeSnapshotLineage {
  feeId: string;
  feeVersion: number;
  pricingSnapshotVersion: number;
  usageIds: string[];
}

export interface GroupedControlCalculationBasis {
  eligibleUsageAmount: ExactMoney;
  thresholdAmount: ExactMoney;
  relation: 'below' | 'equal' | 'above';
}

export interface GroupedControlLineage {
  controlId: string;
  controlVersion: number;
  controlPeriod: GroupedControlPeriodSnapshot;
  billingCycle: GroupedControlPeriodSnapshot;
  feeSnapshots: GroupedControlFeeSnapshotLineage[];
  calculationBasis: GroupedControlCalculationBasis;
  commandId: string;
  idempotencyKey: string;
}

/** Exact, persistence-facing grouped-control line. It is separate from legacy number totals. */
export interface GroupedControlAdjustmentLineSnapshot {
  id: string;
  kind: GroupedControlAdjustmentKind;
  signedAmount: ExactMoney;
  lineage: GroupedControlLineage;
  generatedReportId: string;
  generatedBillId: string;
}

/**
 * An applied fee snapshot. Merge copies these values; it never recalculates
 * pricing, tax, discounts, or rounding from the current contract.
 */
export interface BillingReportLineSnapshot {
  id: string;
  feeName: string;
  displayFeeName?: string;
  description?: string;
  groupedControlKind?: BillingReportGroupedControlLineKind;
  /** Null explicitly means no tax is applied; undefined preserves legacy rendering. */
  taxRate?: string | null;
  memberTaxRates?: Array<string | null>;
  rateCardAvailable?: boolean;
  rateCardName?: string;
  isRollup?: boolean;
  children?: BillingReportLineSnapshot[];
  product?: string;
  billedAs?: string;
  hsnSac?: string;
  usageDisplay?: string;
  feeKind?: BillingReportFeeKind;
  billingCycleStart?: string | null;
  billingCycleEnd?: string | null;
  estimateCycleStart?: string | null;
  estimateCycleEnd?: string | null;
  usageIds?: string[];
  preTaxAmount?: number;
  discountAmount?: number;
  taxAmount?: number;
  netAmount?: number;
  currency?: string;
  sourceReportId?: string;
  sourceLineId?: string;
  /** Preserve prototype-only source snapshot fields without interpreting them. */
  [key: string]: unknown;
}

export interface BillingReportMergeSource {
  id: string;
  billId: string;
}

export interface BillingReportMergeLineage {
  operationId: string;
  sourceReports: BillingReportMergeSource[];
  mergedAt: string;
  mergedBy: string;
}

export interface BillingReportApprovalMetadata {
  document?: {
    id: string;
    type: 'invoice' | 'credit-note';
    number: string;
    mode: 'draft' | 'finalized';
  };
  documentModeSource?: 'company' | 'contract';
  approvedAt: string;
  approvedBy: string;
  approvedById?: string;
  policyVersion?: string;
}

/**
 * Canonical frontend-prototype Billing Report model.
 *
 * Enriched fields remain optional so the existing list seeds can be migrated
 * incrementally without changing their legacy display shape.
 */
export interface BillingReport {
  id: string;
  billId: string;
  customerName: string;
  generatedOn: string;
  fees: string[];
  contractNumber: string;
  buyerId: string;
  billingCycleStart: string;
  billingCycleEnd: string;
  billingCycleDuration: string;
  status: BillingReportStatus;
  netPayable: number;
  currency: string;
  /** Local-only illustrative report; must not be presented as generated billing. */
  displayOnlyScenario?: boolean;
  /** Browser-local prepaid calculation; never eligible for invoice approval. */
  simulation?: {
    operationId: string;
    scenarioKey: string;
    obligationKey: string;
    mode: 'Full' | 'OverageOnly';
  };

  version?: number;
  contractId?: string;
  lineSnapshots?: BillingReportLineSnapshot[];
  usageIds?: string[];
  isMerged?: boolean;
  mergeLineage?: BillingReportMergeLineage;
  voidedIntoId?: string;
  mergeOperationId?: string;
  approval?: BillingReportApprovalMetadata;
}

export interface BillingReportActor {
  id: string;
  name: string;
}
