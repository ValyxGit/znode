import type { Contract, ContractFee } from "../../contracts/index";
import type { BillingReport } from "../reports";

export type PrepaidGenerationMode = "Full" | "OverageOnly";
export interface PrepaidGenerationInput {
  contracts: readonly Contract[];
  feeIds?: readonly string[];
  scenarios: Record<string, { monthlyEstimate: string; actuals: string[] }>;
  /** Optional cycle scope selected per fee in the generation dialog. */
  estimateCycleStarts?: Readonly<Record<string, string>>;
  startDate: string;
  asOfDate: string;
  mode: PrepaidGenerationMode;
  operationId: string;
  existingReports: readonly BillingReport[];
  generatedAt: string;
}

interface PreparedFee {
  contract: Contract;
  fee: ContractFee;
  cadence: number;
  scale: number;
  estimate: bigint;
  actuals: bigint[];
  scenarioKey: string;
  obligationBase: string;
}

const MAX_MINOR = BigInt(Number.MAX_SAFE_INTEGER);

function dateParts(value: string): [number, number, number] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Enter valid ISO dates.");
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(`${value}T00:00:00Z`);
  if (
    !Number.isFinite(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    throw new Error("Enter valid ISO dates.");
  }
  return [year!, month!, day!];
}

function monthDate(start: string, offset: number, end = false): string {
  const [year, month] = dateParts(start);
  const index = year * 12 + month - 1 + offset;
  const targetYear = Math.floor(index / 12);
  const targetMonth = index % 12;
  if (targetYear < 1 || targetYear > 9999) throw new Error("The simulated period is out of range.");
  const date = new Date(
    `${String(targetYear).padStart(4, "0")}-${String(targetMonth + 1).padStart(2, "0")}-01T00:00:00Z`,
  );
  if (end) date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function parseMinor(value: string, digits: number, label: string): bigint {
  if (!/^\d+(?:\.\d+)?$/.test(value.trim())) {
    throw new Error(`${label}: enter a nonnegative billed-value amount.`);
  }
  const [whole, fraction = ""] = value.trim().split(".");
  if (fraction.length > digits) throw new Error(`${label}: use at most ${digits} decimal places.`);
  const amount =
    BigInt(whole!) * BigInt(10 ** digits) + BigInt(fraction.padEnd(digits, "0") || "0");
  if (amount > MAX_MINOR) throw new Error(`${label}: the amount is too large.`);
  return amount;
}

/** Browser-local billed-value simulation; never evaluates rate cards or mutates usages. */
export function planPrepaidGeneration(input: PrepaidGenerationInput): BillingReport[] {
  if (!input.operationId.trim()) throw new Error("A generation operation ID is required.");
  const replay = input.existingReports.filter(
    (report) => report.simulation?.operationId === input.operationId && !report.isMerged,
  );
  if (replay.length > 0) return JSON.parse(JSON.stringify(replay)) as BillingReport[];
  if (input.mode !== "Full" && input.mode !== "OverageOnly")
    throw new Error("Invalid generation mode.");
  const [startYear, startMonth, startDay] = dateParts(input.startDate);
  const [asOfYear, asOfMonth] = dateParts(input.asOfDate);
  if (startDay !== 1) throw new Error("Scenario start must be the first day of a month.");
  if (input.asOfDate < input.startDate)
    throw new Error("Generation date must be on or after scenario start.");
  const elapsedMonths = (asOfYear - startYear) * 12 + asOfMonth - startMonth;
  if (elapsedMonths > 24) throw new Error("The simulation horizon cannot exceed 24 months.");
  if (!Number.isFinite(Date.parse(input.generatedAt)))
    throw new Error("A valid generation timestamp is required.");

  // Validate the complete batch before allocating any output identities.
  const prepared: PreparedFee[] = [];
  const seen = new Set<string>();
  for (const contract of input.contracts) {
    for (const fee of contract.attachedFees ?? []) {
      if (input.feeIds && !input.feeIds.includes(fee.id)) continue;
      if (fee.billingType !== "Prepaid") continue;
      const key = `${contract.id}:${fee.id}`;
      if (seen.has(key)) throw new Error("A prepaid fee is selected more than once.");
      seen.add(key);
      const cadence = fee.billingCycleAmount;
      if (
        fee.billingCycleUnit !== "month" ||
        !Number.isInteger(cadence) ||
        cadence < 1 ||
        cadence > 12
      ) {
        throw new Error(
          `${fee.feeName}: only monthly billing cadences from 1 to 12 months are supported.`,
        );
      }
      const scenario = input.scenarios[key];
      const selectedCycle = input.estimateCycleStarts?.[key];
      if (selectedCycle !== undefined) {
        const [year, month, day] = dateParts(selectedCycle);
        const offset = (year - startYear) * 12 + month - startMonth;
        if (day !== 1 || offset < 0 || offset > 24 || offset % cadence !== 0)
          throw new Error(`${fee.feeName}: select a valid billing cycle.`);
      }
      if (!scenario)
        throw new Error(`${fee.feeName}: enter a monthly estimate and actual billed values.`);
      if (scenario.actuals.length > 24)
        throw new Error(`${fee.feeName}: supply at most 24 actual months.`);
      if (!/^[A-Z]{3}$/.test(contract.currency))
        throw new Error(`${fee.feeName}: invalid currency.`);
      const digits = Number(
        new Intl.NumberFormat("en", {
          style: "currency",
          currency: contract.currency,
        }).resolvedOptions().maximumFractionDigits,
      );
      const scale = 10 ** digits;
      const estimate = parseMinor(scenario.monthlyEstimate, digits, fee.feeName);
      if (estimate * BigInt(cadence) > MAX_MINOR)
        throw new Error(`${fee.feeName}: the upfront amount is too large.`);
      const actuals = scenario.actuals.map((amount, index) =>
        parseMinor(amount, digits, `${fee.feeName}, month ${index + 1}`),
      );
      const obligationBase = JSON.stringify([
        key,
        contract.currency,
        input.startDate,
        cadence,
        estimate.toString(),
      ]);
      const scenarioKey = JSON.stringify([obligationBase, actuals.map(String)]);
      prepared.push({
        contract,
        fee,
        cadence,
        scale,
        estimate,
        actuals,
        scenarioKey,
        obligationBase,
      });
    }
  }

  const existingObligations = new Set(
    input.existingReports.map((report) => report.simulation?.obligationKey).filter(Boolean),
  );
  const outputs: BillingReport[] = [];
  for (const item of prepared) {
    const { contract, fee, cadence, scale, estimate, actuals, scenarioKey, obligationBase } = item;
    const append = (
      offset: number,
      months: number,
      amount: bigint,
      overage: boolean,
      actual?: bigint,
    ) => {
      const cycleOffset = Math.floor(offset / cadence) * cadence;
      const periodStart = monthDate(input.startDate, offset);
      const periodEnd = monthDate(input.startDate, offset + months, true);
      const estimateCycleStart = monthDate(input.startDate, cycleOffset);
      const estimateCycleEnd = monthDate(input.startDate, cycleOffset + cadence, true);
      const selectedCycle = input.estimateCycleStarts?.[`${contract.id}:${fee.id}`];
      if (selectedCycle !== undefined && selectedCycle !== estimateCycleStart) return;
      const obligationKey = JSON.stringify([
        obligationBase,
        overage ? "overage" : "upfront",
        periodStart,
        actual?.toString(),
      ]);
      if (input.mode === "OverageOnly" && existingObligations.has(obligationKey)) return;
      const id = `simulation:${encodeURIComponent(input.operationId)}:${outputs.length + 1}`;
      const netPayable = Number(amount) / scale;
      const feeName = overage ? `${fee.feeName} Overage` : fee.feeName;
      outputs.push({
        id,
        billId: `SIM/${input.operationId}/${outputs.length + 1}`,
        contractId: contract.id,
        contractNumber: contract.contractNumber,
        buyerId: contract.buyerId,
        customerName: contract.customerName,
        generatedOn: input.generatedAt,
        fees: [feeName],
        billingCycleStart: periodStart,
        billingCycleEnd: periodEnd,
        billingCycleDuration: `${months} ${months === 1 ? "month" : "months"}`,
        status: "Draft",
        version: 1,
        netPayable,
        currency: contract.currency,
        usageIds: [],
        simulation: {
          operationId: input.operationId,
          scenarioKey,
          obligationKey,
          mode: input.mode,
        },
        lineSnapshots: [
          {
            id: `${id}:line`,
            feeName,
            feeKind: overage ? "PrepaidOverage" : "Other",
            feeId: fee.id,
            product: fee.productName,
            description: `Simulated ${overage ? "overage" : "upfront estimate"}; no tax applied`,
            billingCycleStart: periodStart,
            billingCycleEnd: periodEnd,
            estimateCycleStart,
            estimateCycleEnd,
            currency: contract.currency,
            preTaxAmount: netPayable,
            discountAmount: 0,
            taxAmount: 0,
            taxRate: null,
            netAmount: netPayable,
            usageIds: [],
          },
        ],
      });
    };
    // Chronological outputs: completed month overage precedes the next upfront cycle.
    for (let month = 0; month <= elapsedMonths; month += 1) {
      if (month > 0 && month <= actuals.length) {
        const actual = actuals[month - 1]!;
        if (actual > estimate) append(month - 1, 1, actual - estimate, true, actual);
      }
      if (month % cadence === 0) append(month, cadence, estimate * BigInt(cadence), false);
    }
  }
  const existingIds = new Set(input.existingReports.map((report) => report.id));
  if (outputs.some((report) => existingIds.has(report.id)))
    throw new Error("Generation output identities already exist.");
  return outputs;
}
