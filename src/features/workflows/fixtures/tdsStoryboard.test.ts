import { describe, expect, it } from "vitest";
import {
  ensureTdsConversation,
  finishTdsThinking,
  submitTdsMessage,
  attachTdsStatement,
  beginTdsChatSend,
  saveTdsChatDraft,
  pauseTdsThinking,
  resumeTdsThinking,
} from "../model/tdsConversation";
import { parseTdsStatementCsv } from "../model/tdsStatement";
import { INITIAL_TDS_CASE, SEED_TDS_DATA as data } from "./tds";
import type { TdsCase } from "../model/tdsTypes";
const at = "2026-11-21T06:00:00Z";
function finish(s: TdsCase): TdsCase {
  let result = s;
  for (let i = 0; i < 8 && result.conversation?.pending?.status === "running"; i++)
    result = finishTdsThinking(result, result.conversation.pending.id, data, at);
  return result;
}
const ask = (s: TdsCase, text: string) => finish(submitTdsMessage(s, text, data));
function run() {
  let s = finish(ensureTdsConversation(INITIAL_TDS_CASE, data));
  s = ask(s, "Include Apex Industries and Northstar");
  s = ask(s, "Fetch from Income Tax Portal");
  expect(s.conversation?.question).toBe("connection");
  return ask(s, "Connect securely using the sample portal");
}
describe("approved TDS storyboard", () => {
  it("includes a connection, source snapshot and expected two-customer results", () => {
    const s = run();
    expect(s.runs[0].source).toBe("portal");
    expect(s.conversation?.messages.some((m) => m.kind === "statement")).toBe(true);
    expect(s.runs[0].statement?.credits).toEqual(data.credits);
    expect(s.runs[0].rows.map((row) => row.difference)).toEqual([600000, 800000]);
  });
  it("shortens and chooses Priya atomically, saves a snapshot and sends exactly once after working", () => {
    let s = ask(run(), "Draft a follow-up for Apex");
    s = ask(s, "Make it shorter and address it to Priya");
    const draft = s.drafts[0];
    expect(draft.contactId).toBe("priya");
    expect(draft.message).toMatch(/^Hello Priya,/);
    expect(draft.message).toContain("INV-0981, INV-1004");
    s = saveTdsChatDraft(s, draft.id, at);
    expect(s.savedDrafts?.[0].draft.message).toBe(draft.message);
    expect(s.receipts).toHaveLength(0);
    s = beginTdsChatSend(s, draft.id);
    expect(s.conversation?.pending?.kind).toBe("send");
    expect(s.receipts).toHaveLength(0);
    const operation = s.conversation!.pending!.id;
    const paused = pauseTdsThinking(s);
    expect(finishTdsThinking(paused, operation, data, at)).toBe(paused);
    s = finish(resumeTdsThinking(paused));
    expect(s.receipts).toHaveLength(1);
    expect(s.receipts[0].draft.message).toBe(draft.message);
    expect(beginTdsChatSend(s, draft.id)).toBe(s);
    const snapshot = s.receipts[0];
    s = ask(s, "Show only Northstar");
    expect(s.conversation?.messages.at(-1)?.rowId).toBe("northstar");
    s = ask(s, "Finish for now");
    expect(s.runs[0].reviewedAt).toBeUndefined();
    expect(s.receipts[0]).toBe(snapshot);
    expect(s.conversation?.messages.at(-1)?.text).toContain("Northstar still needs review");
  });
  it("uses uploaded credit amounts and keeps the previous run source immutable", () => {
    let s = run();
    const old = s.runs[0];
    s = ask(s, "Start another reconciliation");
    s = ask(s, "July–September 2026");
    s = ask(s, "Only Apex");
    s = ask(s, "Upload statement");
    const credits = parseTdsStatementCsv(
      "id,tan,date,amount_inr\nUP-1,MUMA12345B,2026-09-14,15000.50",
    );
    s = finish(attachTdsStatement(s, "new-credit.csv", credits, at, "upload"));
    expect(s.runs[1].rows[0].credited).toBe(1500050);
    expect(s.runs[1].rows[0].difference).toBe(299950);
    expect(s.runs[1].statement?.fileName).toBe("new-credit.csv");
    expect(s.runs[0]).toBe(old);
    expect(s.runs[0].rows[0].credited).toBe(1200000);
  });
});
describe("CSV statement validation", () => {
  for (const body of [
    "id,tan,date,amount_inr\nx,MUMA12345B,2026-09-31,1",
    "id,tan,date,amount_inr\nx,MUMA12345B,2026-09-14,-1",
    "id,tan,date,amount_inr\nx,MUMA12345B,2026-09-14,1.123",
    "id,tan,date,amount_inr\nx,MUMA12345B,2026-09-14,1\nx,MUMA12345B,2026-09-14,2",
    "wrong,headers",
  ]) {
    it(`rejects malformed statement ${body.slice(-15)}`, () =>
      expect(() => parseTdsStatementCsv(body)).toThrow());
  }
});
