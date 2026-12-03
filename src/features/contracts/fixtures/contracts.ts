import type { Contract } from "../index";
import { applyContractTimelineExample } from "../timelineExample";
import { feeScheduleSnapshot } from "../groupedControls";
import { RAW_DEMO_CONTRACTS } from "./contractsRaw";
import { FIGMA_MG_EMAIL_SCENARIO } from "./contractScenario";
import { seedSubscriptionFee, seedRealContractFee, SEED_REAL_FEES } from "./contractHelpers";

export /**
 * Backfill `attachedFees` on every Active contract that lacks them. An
 * Active contract with no fees has nothing to bill, so the demo data
 * gets one Subscription Fee covering the full contract duration.
 */
const BACKFILLED_DEMO_CONTRACTS: Contract[] = RAW_DEMO_CONTRACTS.map((c, i) => {
  if (c.attachedFees && c.attachedFees.length > 0) return c;

  // Active contracts: one Subscription Fee (they render read-only — the
  // fee just needs to exist so there's something to bill).
  if (c.status === "Active") {
    const fee = seedSubscriptionFee(c);
    return { ...c, attachedFees: [fee], fees: [fee.feeName] };
  }

  // Draft contracts are editable — backfill 2–3 *real* fees so the
  // fee-row edit pencil opens the full editor with resolvable master
  // data. Vary the slice by index so contracts don't all look identical.
  if (c.status === "Draft") {
    const count = 2 + (i % 2); // 2 or 3 fees
    const picks = Array.from(
      { length: count },
      (_, k) => SEED_REAL_FEES[(i + k) % SEED_REAL_FEES.length],
    );
    const attachedFees = picks.map((f, seq) => seedRealContractFee(c, f, seq));
    // Force USD so the fee's (USD-only) rate cards are present in the
    // contract's currency — otherwise the editor shows the "add rate card"
    // gate. See SEED_REAL_FEES note.
    return {
      ...c,
      currency: "USD",
      attachedFees,
      fees: attachedFees.map((f) => f.feeName),
    };
  }

  return c;
});

export function applyGroupedControlsExample(contracts: Contract[]): Contract[] {
  return contracts.map((contract) => {
    if (contract.id !== "cn1" || !contract.attachedFees?.[0]) return contract;
    const [firstFee, secondFee] = contract.attachedFees;
    const feeIds = [firstFee.id, secondFee?.id].filter((id): id is string => !!id);
    const schedule = feeScheduleSnapshot({
      id: firstFee.id,
      name: firstFee.feeName,
      productName: firstFee.productName,
      billingType: firstFee.billingType,
      billingCycleAmount: firstFee.billingCycleAmount,
      billingCycleUnit: firstFee.billingCycleUnit,
      durationStart: firstFee.durationStart,
      firstBillingPeriodEndDate: firstFee.firstBillingPeriodEndDate,
      firstBillingPeriodEndRule: firstFee.firstBillingPeriodEndRule,
      hasEstimates: firstFee.estimateEnabled !== false && (firstFee.estimates?.length ?? 0) > 0,
    });
    return {
      ...contract,
      contractControls: {
        ...contract.contractControls,
        contractLimits: {
          minimum: { currency: contract.currency, minorUnits: "200000", minorUnitScale: 2 },
          maximum: { currency: contract.currency, minorUnits: "1000000", minorUnitScale: 2 },
        },
        minimumGuarantees: [
          {
            id: "mg-demo-cn1",
            version: 1,
            kind: "minimum_guarantee",
            feeIds,
            billingType: firstFee.billingType,
            amount: { currency: contract.currency, minorUnits: "100050", minorUnitScale: 2 },
            period: { count: 3, unit: "month" },
            schedule,
            status: "Pending",
            createdAt: "2026-09-21T06:00:00.000Z",
            createdBy: "Arjun Mehta",
          },
        ],
        maximumCaps: [
          {
            id: "cap-demo-cn1",
            version: 1,
            kind: "maximum_cap",
            feeIds: [firstFee.id],
            billingType: firstFee.billingType,
            amount: { currency: contract.currency, minorUnits: "500000", minorUnitScale: 2 },
            period: { kind: "billing_cycle" },
            schedule,
            status: "Pending",
            createdAt: "2026-09-21T06:00:00.000Z",
            createdBy: "Arjun Mehta",
          },
        ],
      },
    };
  });
}

export const DEMO_CONTRACTS: Contract[] = applyGroupedControlsExample(
  applyContractTimelineExample([...BACKFILLED_DEMO_CONTRACTS, FIGMA_MG_EMAIL_SCENARIO]),
);
