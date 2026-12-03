import type { TdsLiveScope } from "./tdsLiveContract";

export type LedgerMapping = "Payment" | "Adjustment" | "Other";

export type TdsWorkflowPlan = {
  /** Fixed scope saved by earlier workflow drafts. */
  scope?: TdsLiveScope | null;
  period?: Pick<TdsLiveScope, "start" | "end">;
  customers?: TdsLiveScope["customers"];
  source?: "portal" | "upload";
  portalCredentialLabel?: string;
  followUp: boolean;
};

export interface WorkflowSchedule {
  frequency: string;
  /** One or more times of day. The schedule fires at each. Always non-empty. */
  times: string[];
  /** Active day for "Weekly" frequency. */
  weekDay: string;
  /** Days enabled for "Daily" frequency. Defaults to all 7. Empty means invalid. */
  dailyDays: string[];
  monthDate: string;
  timeZone?: string;
}

export const ALL_WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export interface Workflow {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  lastUpdatedBy: string;
  /** ISO timestamp of the last production execution. Null if never run. */
  lastRunDate: string | null;
  testRunName: string | null;
  testRunDate: string | null;
  status: "Active" | "Paused" | "Draft";
  schedule: WorkflowSchedule;
  segments: string[];
  tdsReconciliation?: TdsWorkflowPlan;
  ledgerReconciliation?: {
    pyMapping: LedgerMapping;
    version: number;
    runs: { id: string; timestamp: string; pyMapping: LedgerMapping }[];
  };
}
