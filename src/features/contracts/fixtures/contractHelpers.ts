import type { ContractFee, Contract } from "../index";

export // Demo fee catalogue assigned to seed contracts so the "Contains Fee(s)"
// filter has something to chew on. Real data would come from the contract's
// configured fees.
const DEMO_FEE_CATALOGUE = [
  "Freight Fee",
  "Platform Fee",
  "Processing Fee",
  "Setup Fee",
  "Subscription Fee",
  "Transaction Fee",
] as const;

export function parseDateMs(d: string): number {
  return new Date(d).getTime();
}

export /**
 * Resolve the duration fields for a seeded fee. When the contract has an
 * anchored start date, the fee gets an absolute date range (start → end),
 * matching the rule that a known contract start date yields concrete
 * billing dates. Only when the contract has no start date does it fall
 * back to cycle-mode ("1st … Nth Billing Cycle").
 */
function seedDuration(
  c: Contract,
): Pick<ContractFee, "durationMode" | "durationStart" | "durationEnd"> {
  if (c.startDate) {
    return { durationMode: "date", durationStart: c.startDate, durationEnd: c.endDate };
  }
  const months = c.duration.includes("6 months") ? 6 : 12;
  return {
    durationMode: "cycle",
    durationStart: "1st Billing Cycle",
    durationEnd: `${months}th Billing Cycle`,
  };
}

export /**
 * Build a minimal `attachedFees` entry so Active demo contracts demo
 * correctly (an Active contract with zero fees has nothing to bill).
 */
function seedSubscriptionFee(c: Contract): ContractFee {
  return {
    id: `${c.id}::seed-subscription::0`,
    feeId: "fee-seed-subscription",
    productId: "prod-seed-platform",
    feeName: "Subscription Fee",
    feeDescription: "Recurring platform subscription",
    productName: "Platform Subscription",
    billingType: "Postpaid",
    billingCycleAmount: 1,
    billingCycleUnit: "month",
    ...seedDuration(c),
  };
}

export /**
 * Real fees from the seed `INITIAL_PRODUCT_FEES_MAP` (mockData.ts). Draft
 * demo contracts are backfilled with a slice of these so the contract
 * fee-row edit pencil opens the full fee editor with resolvable master
 * data (rate cards, currencies, fee limits) rather than an empty stub.
 *
 * IMPORTANT: only fees that actually have rate cards are listed here, and
 * all seed rate cards are priced in USD — so Draft contracts backfilled
 * with these are forced to USD (see the backfill below) to guarantee the
 * fee's rate card is present in the contract's currency. Keep these ids in
 * sync with `STOREFRONT_NEXUS_FEES` / product "2".
 */
const SEED_REAL_FEES: Array<{
  productId: string;
  feeId: string;
  feeName: string;
  productName: string;
}> = [
  { productId: "1", feeId: "f1", feeName: "Transaction Fee", productName: "Storefront Nexus" },
  { productId: "1", feeId: "f2", feeName: "Platform Access Fee", productName: "Storefront Nexus" },
  { productId: "2", feeId: "f5", feeName: "SKU Tracking Fee", productName: "Inventory Manager" },
  { productId: "2", feeId: "f6", feeName: "Sync Overage Fee", productName: "Inventory Manager" },
];

export /** Build a ContractFee referencing a real master fee. Duration is absolute
 *  (contract date range) when the contract has a start date, else cycle-mode. */
function seedRealContractFee(
  c: Contract,
  fee: (typeof SEED_REAL_FEES)[number],
  seq: number,
): ContractFee {
  return {
    id: `${c.id}::${fee.feeId}::${seq}`,
    feeId: fee.feeId,
    productId: fee.productId,
    feeName: fee.feeName,
    productName: fee.productName,
    billingType: "Postpaid",
    billingCycleAmount: 1,
    billingCycleUnit: "month",
    ...seedDuration(c),
  };
}
