import { ALL_WEEKDAYS, type LedgerMapping, type Workflow } from "./workflows";

export const NORTHSTAR_WORKFLOW_ID = "northstar-ledger-reconciliation";

export const describeNorthstarTrigger = (monthly: boolean) =>
  monthly ? "Monthly · 1st at 9:00 AM IST" : "Run manually";

export const NORTHSTAR_HANDLING: Record<LedgerMapping, string> = {
  Payment: "Compare with payments against INV-740",
  Adjustment: "Compare with adjustment entries against INV-740",
  Other: "Leave unmatched and include in the report for review",
};

export function createNorthstarWorkflow(
  mapping: LedgerMapping,
  monthly: boolean,
  now: Date,
): Workflow {
  const stamp = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(now);
  return {
    id: NORTHSTAR_WORKFLOW_ID,
    name: "Northstar ledger reconciliation",
    description: `PY → ${mapping} · ${describeNorthstarTrigger(monthly)}`,
    lastUpdated: stamp,
    lastUpdatedBy: "You",
    lastRunDate: null,
    testRunName: "Sample dry run",
    testRunDate: stamp,
    status: "Active",
    schedule: {
      frequency: monthly ? "Monthly" : "Manual",
      times: ["09:00"],
      monthDate: "1",
      timeZone: "Asia/Kolkata",
      weekDay: "Monday",
      dailyDays: ALL_WEEKDAYS,
    },
    segments: [],
    ledgerReconciliation: { pyMapping: mapping, version: 1, runs: [] },
  };
}

export function recordReconciliationRun(
  workflow: Workflow,
  timestamp: string,
  runId: string,
): Workflow {
  const config = workflow.ledgerReconciliation;
  if (!config || workflow.status !== "Active") return workflow;
  return {
    ...workflow,
    lastRunDate: timestamp,
    ledgerReconciliation: {
      ...config,
      runs: [{ id: runId, timestamp, pyMapping: config.pyMapping }, ...config.runs],
    },
  };
}
