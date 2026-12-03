import type { Contract, ContractFee } from "../index";

export const CONTRACT_TIMELINE_EXAMPLE_ID = "cn16";
export const CONTRACT_TIMELINE_DENSITY_EXAMPLE_ID = "cn17";

export const CONTRACT_TIMELINE_EXAMPLE_FEES: ContractFee[] = [
  {
    id: "cn16::monthly-platform-subscription::0",
    feeId: "fee-monthly-platform-subscription",
    productId: "prod-billing-platform",
    feeName: "Monthly Platform Subscription",
    feeDescription: "Core platform access billed every month",
    productName: "Billing Platform",
    billingType: "Postpaid",
    billingCycleAmount: 1,
    billingCycleUnit: "month",
    durationMode: "date",
    durationStart: "01 Jan 2026",
    durationEnd: "31 Dec 2026",
  },
  {
    id: "cn16::quarterly-success-fee::1",
    feeId: "fee-quarterly-success",
    productId: "prod-customer-success",
    feeName: "Quarterly Success Fee",
    feeDescription: "Quarterly account review and optimisation",
    productName: "Customer Success",
    billingType: "Postpaid",
    billingCycleAmount: 3,
    billingCycleUnit: "month",
    durationMode: "date",
    durationStart: "01 Jan 2026",
    durationEnd: "31 Dec 2026",
  },
  {
    id: "cn16::half-yearly-support-retainer::2",
    feeId: "fee-half-yearly-support",
    productId: "prod-premium-support",
    feeName: "Half-yearly Support Retainer",
    feeDescription: "Priority support billed every six months",
    productName: "Premium Support",
    billingType: "Postpaid",
    billingCycleAmount: 6,
    billingCycleUnit: "month",
    durationMode: "date",
    durationStart: "01 Jan 2026",
    durationEnd: "31 Dec 2026",
  },
];

const DENSITY_EXAMPLE_PRODUCTS = [
  "Accounts Payable",
  "Accounts Receivable",
  "Payments",
  "Collections",
  "Reconciliation",
  "Reporting",
  "Analytics",
  "Integrations",
  "Workflow",
  "Support",
] as const;

const DENSITY_EXAMPLE_FEE_KINDS = [
  { name: "Platform Access", cadence: 1 },
  { name: "Usage Overage", cadence: 1 },
  { name: "Automation Pack", cadence: 3 },
  { name: "Service Retainer", cadence: 6 },
] as const;

export const CONTRACT_TIMELINE_DENSITY_EXAMPLE_FEES: ContractFee[] =
  DENSITY_EXAMPLE_PRODUCTS.flatMap((productName, productIndex) =>
    DENSITY_EXAMPLE_FEE_KINDS.map((kind, kindIndex) => {
      const sequence = productIndex * DENSITY_EXAMPLE_FEE_KINDS.length + kindIndex + 1;
      const slug = `${productName}-${kind.name}`.toLowerCase().replaceAll(" ", "-");
      return {
        id: `cn17::${slug}::${sequence}`,
        feeId: `fee-density-${sequence}`,
        productId: `prod-density-${productIndex + 1}`,
        feeName: `${productName} ${kind.name}`,
        feeDescription: `${kind.name} for the ${productName} product`,
        productName,
        billingType: "Postpaid" as const,
        billingCycleAmount: kind.cadence,
        billingCycleUnit: "month" as const,
        durationMode: "date" as const,
        durationStart: "01 Feb 2026",
        durationEnd: "31 Jan 2027",
      };
    }),
  );

function hasTimelineExampleFees(contract: Contract, expectedFees: ContractFee[]): boolean {
  const actual = contract.attachedFees ?? [];
  if (actual.length !== expectedFees.length) return false;

  return expectedFees.every((expected, index) => {
    const current = actual[index];
    return (
      current?.id === expected.id &&
      current.feeName === expected.feeName &&
      current.productName === expected.productName &&
      current.billingType === expected.billingType &&
      current.billingCycleAmount === expected.billingCycleAmount &&
      current.billingCycleUnit === expected.billingCycleUnit &&
      current.durationMode === expected.durationMode &&
      current.durationStart === expected.durationStart &&
      current.durationEnd === expected.durationEnd
    );
  });
}

/**
 * Apply the standard and high-density timeline demos without disturbing any
 * other contract.
 * Returning the original array when it already matches avoids redundant local
 * storage writes when the provider remounts in development.
 */
export function applyContractTimelineExample(contracts: Contract[]): Contract[] {
  let changed = false;
  const next = contracts.map((contract) => {
    const expectedFees =
      contract.id === CONTRACT_TIMELINE_EXAMPLE_ID
        ? CONTRACT_TIMELINE_EXAMPLE_FEES
        : contract.id === CONTRACT_TIMELINE_DENSITY_EXAMPLE_ID
          ? CONTRACT_TIMELINE_DENSITY_EXAMPLE_FEES
          : null;
    if (!expectedFees) return contract;

    const expectedNames = expectedFees.map((fee) => fee.feeName);
    const namesMatch =
      contract.fees?.length === expectedNames.length &&
      expectedNames.every((name, index) => contract.fees?.[index] === name);
    const statusMatches =
      contract.id !== CONTRACT_TIMELINE_DENSITY_EXAMPLE_ID || contract.status === "Active";

    if (namesMatch && statusMatches && hasTimelineExampleFees(contract, expectedFees)) {
      return contract;
    }

    changed = true;
    return {
      ...contract,
      ...(contract.id === CONTRACT_TIMELINE_DENSITY_EXAMPLE_ID
        ? { status: "Active" as const }
        : {}),
      fees: expectedNames,
      attachedFees: expectedFees.map((fee) => ({ ...fee })),
    };
  });

  return changed ? next : contracts;
}
