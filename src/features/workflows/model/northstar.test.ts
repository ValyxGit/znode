import { describe, expect, it } from "vitest";
import { createNorthstarWorkflow, recordReconciliationRun } from "./northstar";

const firstRun = "2026-11-18T12:00:00.000Z";
const secondRun = "2026-11-18T13:00:00.000Z";

describe("published Northstar workflow", () => {
  it("preserves the chosen rule and schedule while recording each rerun", () => {
    const workflow = createNorthstarWorkflow("Adjustment", true, new Date(firstRun));
    const first = recordReconciliationRun(workflow, firstRun, "run-1");
    const second = recordReconciliationRun(first, secondRun, "run-2");

    expect(second.schedule).toMatchObject({
      frequency: "Monthly",
      monthDate: "1",
      times: ["09:00"],
      timeZone: "Asia/Kolkata",
    });
    expect(second.lastRunDate).toBe(secondRun);
    expect(second.ledgerReconciliation?.runs).toEqual([
      { id: "run-2", timestamp: secondRun, pyMapping: "Adjustment" },
      { id: "run-1", timestamp: firstRun, pyMapping: "Adjustment" },
    ]);
    expect(workflow.ledgerReconciliation?.runs).toEqual([]);
  });

  it("keeps manual workflows on demand and prevents a paused workflow from running", () => {
    const workflow = createNorthstarWorkflow("Other", false, new Date(firstRun));
    expect(workflow.schedule.frequency).toBe("Manual");

    const paused = { ...workflow, status: "Paused" as const };
    expect(recordReconciliationRun(paused, firstRun, "run-1")).toBe(paused);
  });
});
