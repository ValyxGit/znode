import type { BillingReport, BillingReportActor, BillingReportLineSnapshot } from "../reports";

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export type BillingReportMergeErrorCode =
  | "EMPTY_SELECTION"
  | "DUPLICATE_REPORT_ID"
  | "REPORT_NOT_FOUND"
  | "REPORT_NOT_DRAFT"
  | "REPORT_ALREADY_CONSUMED"
  | "DUPLICATE_OPERATION"
  | "MISSING_EXPECTED_VERSION"
  | "VERSION_CONFLICT"
  | "TOO_FEW_REPORTS_FOR_CONTRACT"
  | "MIXED_CURRENCY"
  | "INVALID_CYCLE"
  | "INVALID_OUTPUT_IDENTITY"
  | "OUTPUT_ID_CONFLICT";

export class BillingReportMergeError extends Error {
  constructor(
    public readonly code: BillingReportMergeErrorCode,
    message: string,
    public readonly reportIds: string[] = [],
  ) {
    super(message);
    this.name = "BillingReportMergeError";
  }
}

export interface MergeBillingReportsCommand {
  operationId: string;
  reportIds: string[];
  actor: BillingReportActor | string;
  expectedVersions?: Record<string, number>;
}

export interface BillingReportIdentityFactoryContext {
  operationId: string;
  contractKey: string;
  contractNumber: string;
  groupIndex: number;
  sourceReportIds: string[];
}

export interface BillingReportIdentity {
  id: string;
  billId: string;
}

export interface MergeBillingReportsDependencies {
  /** ISO datetime. Inject in tests and in the prototype operation adapter. */
  now?: () => string;
  idFactory?: (context: BillingReportIdentityFactoryContext) => BillingReportIdentity;
}

export interface MergeBillingReportsPlan {
  operationId: string;
  nextReports: BillingReport[];
  mergedReports: BillingReport[];
  voidedReports: BillingReport[];
  mergedReportIdsByContract: Record<string, string>;
}

interface ValidatedGroup {
  contractKey: string;
  reports: BillingReport[];
  cycleStart: string;
  cycleEnd: string;
}

function isValidDateParts(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const value = new Date(Date.UTC(year, month - 1, day));
  return (
    value.getUTCFullYear() === year &&
    value.getUTCMonth() === month - 1 &&
    value.getUTCDate() === day
  );
}

function isoFromParts(year: number, month: number, day: number): string | null {
  if (!isValidDateParts(year, month, day)) return null;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Parse canonical ISO dates and the dashboard's legacy `01 Jan 2025` dates. */
export function parseBillingDateToIso(input: string): string | null {
  const value = input.trim();
  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);
  if (isoMatch) {
    return isoFromParts(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  const legacyMatch = value.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (legacyMatch) {
    const month = MONTHS[legacyMatch[2].toLowerCase()];
    if (!month) return null;
    return isoFromParts(Number(legacyMatch[3]), month, Number(legacyMatch[1]));
  }

  return null;
}

function sourceVersion(report: BillingReport): number {
  return report.version ?? 1;
}

function contractKey(report: BillingReport): string {
  return report.contractId?.trim() || report.contractNumber.trim();
}

function actorName(actor: BillingReportActor | string): string {
  return typeof actor === "string" ? actor : actor.name;
}

/** Format canonical and legacy billing dates consistently for dashboard surfaces. */
export function formatBillingDateForDisplay(input: string): string {
  const iso = parseBillingDateToIso(input);
  if (!iso) return input;
  const [year, month, day] = iso.split("-").map(Number);
  return `${String(day).padStart(2, "0")} ${MONTH_LABELS[month - 1]} ${year}`;
}

function cycleDuration(startIso: string, endIso: string): string {
  const [startYear, startMonth, startDay] = startIso.split("-").map(Number);
  const [endYear, endMonth, endDay] = endIso.split("-").map(Number);
  const lastEndDay = new Date(Date.UTC(endYear, endMonth, 0)).getUTCDate();
  if (startDay === 1 && endDay === lastEndDay) {
    const months = (endYear - startYear) * 12 + endMonth - startMonth + 1;
    return `${months} ${months === 1 ? "month" : "months"}`;
  }

  const start = Date.parse(`${startIso}T00:00:00.000Z`);
  const end = Date.parse(`${endIso}T00:00:00.000Z`);
  const days = Math.round((end - start) / 86_400_000) + 1;
  return `${days} ${days === 1 ? "day" : "days"}`;
}

function cycleSuffix(start: string, end: string): string {
  return `${formatBillingDateForDisplay(start)} – ${formatBillingDateForDisplay(end)}`;
}

function cloneLine(line: BillingReportLineSnapshot): BillingReportLineSnapshot {
  return {
    ...line,
    usageIds: line.usageIds ? [...line.usageIds] : undefined,
  };
}

function sourceLines(report: BillingReport): BillingReportLineSnapshot[] {
  if (report.lineSnapshots?.length) return report.lineSnapshots.map(cloneLine);
  return report.fees.map((feeName, index) => ({
    id: `${report.id}:fee:${index + 1}`,
    feeName,
    feeKind: "Other",
    billingCycleStart: report.billingCycleStart,
    billingCycleEnd: report.billingCycleEnd,
  }));
}

function lineCycle(
  line: BillingReportLineSnapshot,
  report: BillingReport,
): { start: string; end: string } {
  const useEstimate = line.feeKind === "PrepaidOverage";
  const rawStart =
    (useEstimate ? line.estimateCycleStart : line.billingCycleStart) ?? report.billingCycleStart;
  const rawEnd =
    (useEstimate ? line.estimateCycleEnd : line.billingCycleEnd) ?? report.billingCycleEnd;
  const start = parseBillingDateToIso(rawStart);
  const end = parseBillingDateToIso(rawEnd);
  if (!start || !end || start > end) {
    throw new BillingReportMergeError(
      "INVALID_CYCLE",
      `Billing report ${report.billId} has an invalid fee cycle.`,
      [report.id],
    );
  }
  return { start, end };
}

function mergedLines(reports: BillingReport[]): BillingReportLineSnapshot[] {
  return reports.flatMap((report) =>
    sourceLines(report).map((sourceLine) => {
      const line = cloneLine(sourceLine);
      const cycle = lineCycle(line, report);
      return {
        ...line,
        id: `${report.id}:${line.id}`,
        sourceLineId: line.id,
        displayFeeName: `${line.feeName} (${cycleSuffix(cycle.start, cycle.end)})`,
        sourceReportId: report.id,
        billingCycleStart: parseBillingDateToIso(
          line.billingCycleStart ?? report.billingCycleStart,
        ),
        billingCycleEnd: parseBillingDateToIso(line.billingCycleEnd ?? report.billingCycleEnd),
        estimateCycleStart: line.estimateCycleStart
          ? parseBillingDateToIso(line.estimateCycleStart)
          : undefined,
        estimateCycleEnd: line.estimateCycleEnd
          ? parseBillingDateToIso(line.estimateCycleEnd)
          : undefined,
      };
    }),
  );
}

function stableUsageUnion(reports: BillingReport[]): string[] {
  const seen = new Set<string>();
  const output: string[] = [];
  const add = (usageId: string) => {
    if (seen.has(usageId)) return;
    seen.add(usageId);
    output.push(usageId);
  };

  for (const report of reports) {
    report.usageIds?.forEach(add);
    report.lineSnapshots?.forEach((line) => line.usageIds?.forEach(add));
  }
  return output;
}

/**
 * Prototype-only decimal-aware addition. Production must use canonical minor
 * units/decimal strings; this only avoids common binary-float display drift.
 */
function sumPrototypeAmounts(values: number[]): number {
  const decimalPlaces = Math.min(
    6,
    Math.max(
      0,
      ...values.map((value) => {
        const [, decimals = ""] = String(value).split(".");
        return decimals.length;
      }),
    ),
  );
  const scale = 10 ** decimalPlaces;
  return values.reduce((sum, value) => sum + Math.round(value * scale), 0) / scale;
}

function defaultIdFactory(context: BillingReportIdentityFactoryContext): BillingReportIdentity {
  const operationSlug = context.operationId.replace(/[^A-Za-z0-9_-]/g, "").slice(-24) || "merge";
  const ordinal = context.groupIndex + 1;
  return {
    id: `merged_${operationSlug}_${ordinal}`,
    billId: `BR-MERGED-${operationSlug}-${ordinal}`,
  };
}

function validateAndGroup(
  reports: readonly BillingReport[],
  command: MergeBillingReportsCommand,
): ValidatedGroup[] {
  if (!command.reportIds.length) {
    throw new BillingReportMergeError("EMPTY_SELECTION", "Select billing reports to merge.");
  }

  const selectedIds = new Set(command.reportIds);
  if (selectedIds.size !== command.reportIds.length) {
    throw new BillingReportMergeError(
      "DUPLICATE_REPORT_ID",
      "A billing report cannot appear more than once in a merge request.",
      command.reportIds,
    );
  }

  if (
    reports.some(
      (report) =>
        report.mergeOperationId === command.operationId ||
        report.mergeLineage?.operationId === command.operationId,
    )
  ) {
    throw new BillingReportMergeError(
      "DUPLICATE_OPERATION",
      `Merge operation ${command.operationId} has already been applied.`,
      command.reportIds,
    );
  }

  const byId = new Map(reports.map((report) => [report.id, report]));
  const selected = command.reportIds.map((id) => {
    const report = byId.get(id);
    if (!report) {
      throw new BillingReportMergeError("REPORT_NOT_FOUND", `Billing report ${id} was not found.`, [
        id,
      ]);
    }
    return report;
  });

  for (const report of selected) {
    if (report.status !== "Draft") {
      throw new BillingReportMergeError(
        "REPORT_NOT_DRAFT",
        `Billing report ${report.billId} is no longer Draft.`,
        [report.id],
      );
    }
    if (report.voidedIntoId) {
      throw new BillingReportMergeError(
        "REPORT_ALREADY_CONSUMED",
        `Billing report ${report.billId} has already been consumed by a merge.`,
        [report.id],
      );
    }
    if (command.expectedVersions) {
      const expected = command.expectedVersions[report.id];
      if (expected === undefined) {
        throw new BillingReportMergeError(
          "MISSING_EXPECTED_VERSION",
          `Expected version is missing for billing report ${report.billId}.`,
          [report.id],
        );
      }
      if (expected !== sourceVersion(report)) {
        throw new BillingReportMergeError(
          "VERSION_CONFLICT",
          `Billing report ${report.billId} changed before the merge started.`,
          [report.id],
        );
      }
    }
  }

  const groupMap = new Map<string, BillingReport[]>();
  for (const report of selected) {
    const key = contractKey(report);
    const group = groupMap.get(key);
    if (group) group.push(report);
    else groupMap.set(key, [report]);
  }

  return [...groupMap.entries()].map(([key, group]) => {
    if (group.length < 2) {
      throw new BillingReportMergeError(
        "TOO_FEW_REPORTS_FOR_CONTRACT",
        `Contract ${group[0].contractNumber} needs at least two billing reports to merge.`,
        group.map((report) => report.id),
      );
    }

    if (group.some((report) => Boolean(report.simulation) !== Boolean(group[0].simulation))) {
      throw new BillingReportMergeError(
        "REPORT_NOT_DRAFT",
        "Local simulations can only be merged with other local simulations.",
        group.map((report) => report.id),
      );
    }
    const currencies = new Set(group.map((report) => report.currency.trim().toUpperCase()));
    if (currencies.size !== 1) {
      throw new BillingReportMergeError(
        "MIXED_CURRENCY",
        `Contract ${group[0].contractNumber} contains billing reports in different currencies.`,
        group.map((report) => report.id),
      );
    }

    const starts = group.map((report) => parseBillingDateToIso(report.billingCycleStart));
    const ends = group.map((report) => parseBillingDateToIso(report.billingCycleEnd));
    if (starts.some((date) => !date) || ends.some((date) => !date)) {
      throw new BillingReportMergeError(
        "INVALID_CYCLE",
        `Contract ${group[0].contractNumber} contains an invalid billing cycle.`,
        group.map((report) => report.id),
      );
    }
    const cycleStart = [...(starts as string[])].sort()[0];
    const cycleEnd = [...(ends as string[])].sort().at(-1) as string;
    if (cycleStart > cycleEnd) {
      throw new BillingReportMergeError(
        "INVALID_CYCLE",
        `Contract ${group[0].contractNumber} contains an invalid billing cycle.`,
        group.map((report) => report.id),
      );
    }
    // Fee/estimate cycles are part of eligibility too. Resolve them before an
    // ID factory is called so even factory-side counters remain untouched by a
    // validation failure.
    group.forEach((report) => sourceLines(report).forEach((line) => lineCycle(line, report)));
    return { contractKey: key, reports: group, cycleStart, cycleEnd };
  });
}

/**
 * Plan one atomic merge transition over the complete selection.
 *
 * The input collection is never mutated. All groups are validated before IDs
 * are allocated or replacement records are produced.
 */
export function planBillingReportMerge(
  reports: readonly BillingReport[],
  command: MergeBillingReportsCommand,
  dependencies: MergeBillingReportsDependencies = {},
): MergeBillingReportsPlan {
  const groups = validateAndGroup(reports, command);
  const now = dependencies.now?.() ?? new Date().toISOString();
  const idFactory = dependencies.idFactory ?? defaultIdFactory;
  const existingIds = new Set(reports.map((report) => report.id));
  const allocatedIds = new Set<string>();

  const groupOutputs = groups.map((group, groupIndex) => {
    const first = group.reports[0];
    const identity = idFactory({
      operationId: command.operationId,
      contractKey: group.contractKey,
      contractNumber: first.contractNumber,
      groupIndex,
      sourceReportIds: group.reports.map((report) => report.id),
    });
    if (!identity.id.trim() || !identity.billId.trim()) {
      throw new BillingReportMergeError(
        "INVALID_OUTPUT_IDENTITY",
        "The merge output ID factory returned an invalid identity.",
        group.reports.map((report) => report.id),
      );
    }
    if (existingIds.has(identity.id) || allocatedIds.has(identity.id)) {
      throw new BillingReportMergeError(
        "OUTPUT_ID_CONFLICT",
        `The merge output ID ${identity.id} already exists.`,
        group.reports.map((report) => report.id),
      );
    }
    allocatedIds.add(identity.id);

    const lines = mergedLines(group.reports);
    const output: BillingReport = {
      ...first,
      id: identity.id,
      billId: identity.billId,
      generatedOn: now.slice(0, 10),
      fees: lines.map((line) => line.displayFeeName ?? line.feeName),
      billingCycleStart: group.cycleStart,
      billingCycleEnd: group.cycleEnd,
      billingCycleDuration: cycleDuration(group.cycleStart, group.cycleEnd),
      status: "Draft",
      netPayable: sumPrototypeAmounts(group.reports.map((report) => report.netPayable)),
      currency: first.currency.trim().toUpperCase(),
      version: 1,
      lineSnapshots: lines,
      usageIds: stableUsageUnion(group.reports),
      isMerged: true,
      mergeOperationId: command.operationId,
      mergeLineage: {
        operationId: command.operationId,
        sourceReports: group.reports.map((report) => ({ id: report.id, billId: report.billId })),
        mergedAt: now,
        mergedBy: actorName(command.actor),
      },
      voidedIntoId: undefined,
      approval: undefined,
    };
    return { group, output };
  });

  const outputIdBySourceId = new Map<string, string>();
  groupOutputs.forEach(({ group, output }) => {
    group.reports.forEach((source) => outputIdBySourceId.set(source.id, output.id));
  });

  const voidedReports = reports
    .filter((report) => outputIdBySourceId.has(report.id))
    .map((report) => ({
      ...report,
      status: "Voided" as const,
      version: sourceVersion(report) + 1,
      voidedIntoId: outputIdBySourceId.get(report.id),
      mergeOperationId: command.operationId,
    }));
  const voidedById = new Map(voidedReports.map((report) => [report.id, report]));
  const mergedReports = groupOutputs.map(({ output }) => output);
  const nextReports = reports
    .map((report) => voidedById.get(report.id) ?? report)
    .concat(mergedReports);

  return {
    operationId: command.operationId,
    nextReports,
    mergedReports,
    voidedReports,
    mergedReportIdsByContract: Object.fromEntries(
      groupOutputs.map(({ group, output }) => [group.contractKey, output.id]),
    ),
  };
}
