import type {
  ContractBillingType,
  ExactMoney,
  FeeGroupControlKind,
  FeeGroupControlStatus,
} from "../controls";
import type { GroupedControlAdjustmentKind, GroupedControlLineage } from "../../billing/reports";

export type GenerationMode = "Automatic" | "Full" | "OverageOnly";

interface CommandBase {
  commandId: string;
  idempotencyKey: string;
  expectedVersion: number;
}

export type GroupedControlCommand =
  | (CommandBase & { type: "ActivateControl"; atPeriodBoundary: boolean })
  | (CommandBase & { type: "DeactivateControl"; atPeriodBoundary: boolean })
  | (CommandBase & {
      type: "GenerateControlAdjustments";
      mode: GenerationMode;
      closedControlPeriodIds: string[];
    });

export interface LifecycleControlSnapshot {
  id: string;
  version: number;
  kind: FeeGroupControlKind;
  billingType: ContractBillingType;
  status: FeeGroupControlStatus;
  hasEstimatedFees: boolean;
}

export type LifecycleIntent =
  | { type: "TransitionControl"; from: FeeGroupControlStatus; to: FeeGroupControlStatus }
  | { type: "DisableEstimates" }
  | { type: "CalculateClosedPeriods"; mode: GenerationMode; periodIds: string[] }
  | { type: "AppendAudit"; commandId: string };

export interface LifecyclePlan {
  controlId: string;
  expectedVersion: number;
  intents: LifecycleIntent[];
}

/** A calculation output before a server allocates the persisted BR/CN and line identities. */
export interface PlannedGroupedControlAdjustmentLine {
  kind: GroupedControlAdjustmentKind;
  signedAmount: ExactMoney;
  lineage: GroupedControlLineage;
}

export interface CommandReceipt {
  idempotencyKey: string;
  fingerprint: string;
  outcome: "Planned" | "ResultUnknown";
  plan?: LifecyclePlan;
}

export type GroupedControlLifecycleErrorCode =
  | "IDEMPOTENCY_CONFLICT"
  | "RECONCILIATION_REQUIRED"
  | "STALE_VERSION"
  | "INVALID_STATUS"
  | "MID_CYCLE_POLICY_REQUIRED"
  | "UNSUPPORTED_GENERATION_MODE"
  | "MISSING_CLOSED_PERIOD"
  | "DUPLICATE_CLOSED_PERIOD";

export type LifecyclePlanResult =
  | { ok: true; replayed: boolean; plan: LifecyclePlan; receipt: CommandReceipt }
  | { ok: false; code: GroupedControlLifecycleErrorCode };

export function canonicalCommandFingerprint(
  controlId: string,
  command: GroupedControlCommand,
): string {
  const normalized =
    command.type === "GenerateControlAdjustments"
      ? { ...command, closedControlPeriodIds: [...command.closedControlPeriodIds].sort() }
      : command;
  return JSON.stringify({ controlId, command: normalized });
}

export function planGroupedControlCommand({
  control,
  command,
  receipts = [],
}: {
  control: LifecycleControlSnapshot;
  command: GroupedControlCommand;
  receipts?: readonly CommandReceipt[];
}): LifecyclePlanResult {
  const fingerprint = canonicalCommandFingerprint(control.id, command);
  const prior = receipts.find((receipt) => receipt.idempotencyKey === command.idempotencyKey);
  if (prior) {
    if (prior.fingerprint !== fingerprint) return { ok: false, code: "IDEMPOTENCY_CONFLICT" };
    if (prior.outcome === "ResultUnknown" || !prior.plan) {
      return { ok: false, code: "RECONCILIATION_REQUIRED" };
    }
    return { ok: true, replayed: true, plan: prior.plan, receipt: prior };
  }
  if (command.expectedVersion !== control.version) return { ok: false, code: "STALE_VERSION" };
  if (control.status === "ResultUnknown") return { ok: false, code: "RECONCILIATION_REQUIRED" };

  const intents: LifecycleIntent[] = [];
  if (command.type === "ActivateControl") {
    if (!command.atPeriodBoundary) return { ok: false, code: "MID_CYCLE_POLICY_REQUIRED" };
    if (control.status !== "Pending" && control.status !== "WaitingForActiveFee") {
      return { ok: false, code: "INVALID_STATUS" };
    }
    intents.push({ type: "TransitionControl", from: control.status, to: "Activating" });
    if (
      control.kind === "minimum_guarantee" &&
      control.billingType === "Prepaid" &&
      control.hasEstimatedFees
    ) {
      intents.push({ type: "DisableEstimates" });
    }
  } else if (command.type === "DeactivateControl") {
    if (!command.atPeriodBoundary) return { ok: false, code: "MID_CYCLE_POLICY_REQUIRED" };
    if (control.status !== "Active") return { ok: false, code: "INVALID_STATUS" };
    intents.push({ type: "TransitionControl", from: "Active", to: "Deactivating" });
  } else {
    if (control.status !== "Active") return { ok: false, code: "INVALID_STATUS" };
    if (
      command.mode === "Full" &&
      control.kind === "minimum_guarantee" &&
      control.billingType === "Postpaid"
    ) {
      return { ok: false, code: "UNSUPPORTED_GENERATION_MODE" };
    }
    if (command.closedControlPeriodIds.length === 0) {
      return { ok: false, code: "MISSING_CLOSED_PERIOD" };
    }
    if (new Set(command.closedControlPeriodIds).size !== command.closedControlPeriodIds.length) {
      return { ok: false, code: "DUPLICATE_CLOSED_PERIOD" };
    }
    intents.push({
      type: "CalculateClosedPeriods",
      mode: command.mode,
      periodIds: [...command.closedControlPeriodIds].sort(),
    });
  }
  intents.push({ type: "AppendAudit", commandId: command.commandId });
  const plan: LifecyclePlan = { controlId: control.id, expectedVersion: control.version, intents };
  const receipt: CommandReceipt = {
    idempotencyKey: command.idempotencyKey,
    fingerprint,
    outcome: "Planned",
    plan,
  };
  return { ok: true, replayed: false, plan, receipt };
}
