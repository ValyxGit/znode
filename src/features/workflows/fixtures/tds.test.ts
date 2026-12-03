import { describe, expect, it } from "vitest";
import {
  completeTdsRun,
  isTdsPrompt,
  prepareTdsDrafts,
  reconcileTds,
  sendTdsDraft,
  tdsTotals,
  validTdsScope,
} from "../model/tdsReconciliation";
import { INITIAL_TDS_CASE as initialTdsCase, SEED_TDS_CREDITS, SEED_TDS_DATA } from "./tds";
const scope = initialTdsCase.scope;
const run = () =>
  completeTdsRun({ ...initialTdsCase, stage: "running" }, "2026-11-20T06:30:00Z", SEED_TDS_DATA);
describe("TDS reconciliation prototype", () => {
  it("routes TDS requests separately from ledger reconciliation", () => {
    expect(isTdsPrompt("Do TDS recon")).toBe(true);
    expect(isTdsPrompt("Compare tax credits")).toBe(true);
    expect(isTdsPrompt("Reconcile Northstar ledger")).toBe(false);
  });
  it("compares by TAN and period, separates unassigned credit and derives totals", () => {
    const { rows, unassigned } = reconcileTds(scope, SEED_TDS_DATA);
    expect(rows.map((r) => [r.id, r.status])).toEqual([
      ["apex", "Short credit"],
      ["northstar", "No credit found"],
      ["meridian", "Matched"],
    ]);
    expect(tdsTotals(rows)).toEqual({ expected: 3600000, credited: 2200000, difference: 1400000 });
    expect(unassigned.map((r) => r.id)).toEqual(["26AS-19"]);
    expect(rows[0].deductions.map((r) => r.invoice)).toEqual(["INV-0981", "INV-1004"]);
  });
  it("keeps customer and date scope exact without treating unselected customers as unassigned", () => {
    const result = reconcileTds({ ...scope, customerIds: ["meridian"] }, SEED_TDS_DATA);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].difference).toBe(0);
    expect(result.unassigned).toHaveLength(1);
    expect(
      reconcileTds({ ...scope, start: "2026-10-01", end: "2026-10-31" }, SEED_TDS_DATA).rows,
    ).toHaveLength(0);
  });
  it("deduplicates source credits and flags excess credits for review", () => {
    const duplicate = reconcileTds(scope, {
      ...SEED_TDS_DATA,
      credits: [...SEED_TDS_CREDITS, SEED_TDS_CREDITS[0]],
    });
    expect(duplicate.rows[0].credited).toBe(1200000);
    const excess = reconcileTds(scope, {
      ...SEED_TDS_DATA,
      credits: [{ ...SEED_TDS_CREDITS[0], paise: 2000000 }],
    });
    expect(excess.rows[0].status).toBe("Needs review");
    expect(excess.rows[0].difference).toBe(0);
  });
  it("validates dates and customers, and completes a running run once", () => {
    expect(validTdsScope(scope)).toBe(true);
    expect(validTdsScope({ ...scope, start: "2026-09-31" })).toBe(false);
    expect(validTdsScope({ ...scope, customerIds: [] })).toBe(false);
    expect(validTdsScope({ ...scope, start: "2026-10-01" })).toBe(false);
    const completed = run();
    expect(completeTdsRun(completed, "2026-11-20T07:00:00Z", SEED_TDS_DATA)).toBe(completed);
  });
  it("creates separate drafts for actual selected differences, excluding matched rows", () => {
    const prepared = prepareTdsDrafts({ ...run(), selectedIds: ["apex", "meridian"] });
    expect(prepared.drafts).toHaveLength(1);
    expect(prepared.drafts[0].row.id).toBe("apex");
    expect(prepared.drafts[0].message).toContain("INV-0981, INV-1004");
    const changed = prepareTdsDrafts({ ...prepared, selectedIds: ["northstar"] });
    expect(changed.drafts.map((d) => d.row.id)).toEqual(["apex", "northstar"]);
    expect(changed.drafts[0]).toEqual(prepared.drafts[0]);
  });
  it("requires explicit recipient and preserves an immutable, idempotent sent snapshot", () => {
    let prepared = prepareTdsDrafts({ ...run(), selectedIds: ["apex"] });
    const id = prepared.drafts[0].id;
    expect(sendTdsDraft(prepared, id, "2026-11-20T07:00:00Z")).toBe(prepared);
    prepared = {
      ...prepared,
      drafts: prepared.drafts.map((d) => ({
        ...d,
        contactId: "rohan",
        message: "Please share proof by Friday.",
      })),
    };
    const sent = sendTdsDraft(prepared, id, "2026-11-20T07:00:00Z");
    expect(sent.receipts[0].recipient.email).toBe("rohan@apex.example");
    expect(sent.receipts[0].draft.message).toBe("Please share proof by Friday.");
    expect(sent.runs[0].rows[0].status).toBe("Short credit");
    expect(sent.runs[0].rows[0].difference).toBe(600000);
    expect(sendTdsDraft(sent, id, "2026-11-20T08:00:00Z")).toBe(sent);
    const edited = {
      ...sent,
      drafts: sent.drafts.map((d) => ({ ...d, message: "Changed later" })),
    };
    expect(edited.receipts[0].draft.message).toBe("Please share proof by Friday.");
  });
});
