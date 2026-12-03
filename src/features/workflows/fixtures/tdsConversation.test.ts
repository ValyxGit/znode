import { describe, expect, it } from "vitest";
import {
  ensureTdsConversation,
  submitTdsMessage,
  finishTdsThinking,
  pauseTdsThinking,
  resumeTdsThinking,
  sendTdsChatEmail,
} from "../model/tdsConversation";
import { completeTdsRun } from "../model/tdsReconciliation";
import { INITIAL_TDS_CASE, SEED_TDS_DATA as data } from "./tds";
import type { TdsCase } from "../model/tdsTypes";
const at = "2026-11-20T10:00:00Z";
const finish = (state: TdsCase) => {
  let result = state;
  for (let i = 0; i < 8 && result.conversation?.pending?.status === "running"; i++)
    result = finishTdsThinking(result, result.conversation.pending.id, data, at);
  return result;
};
const ask = (s: TdsCase, text: string) => {
  const result = submitTdsMessage(s, text, data);
  return result.conversation?.pending?.status === "running" ? finish(result) : result;
};
function sample() {
  let s = finish(ensureTdsConversation({ ...INITIAL_TDS_CASE, prompt: "Reconcile TDS" }, data));
  s = ask(s, "July–September 2026");
  s = ask(s, "All sample customers");
  return ask(s, "Use sample statement");
}
describe("TDS conversational interaction", () => {
  it("asks only missing facts and retains actual choice turns", () => {
    let s = finish(
      ensureTdsConversation(
        { ...INITIAL_TDS_CASE, prompt: "Reconcile TDS for Apex for July to September 2026" },
        data,
      ),
    );
    expect(s.conversation?.question).toBe("source");
    s = ask(s, "Use sample Form 26AS");
    expect(s.runs[0].rows.map((r) => r.id)).toEqual(["apex"]);
    expect(s.conversation?.messages.filter((m) => m.role === "user").map((m) => m.text)).toEqual([
      "Reconcile TDS for Apex for July to September 2026",
      "Use sample Form 26AS",
    ]);
  });
  it("keeps a statement decision pending until an explicit source is selected", () => {
    let s = finish(
      ensureTdsConversation(
        { ...INITIAL_TDS_CASE, prompt: "Reconcile TDS for Apex for July to September 2026" },
        data,
      ),
    );
    s = ask(s, "I don't have a statement");
    expect(s.conversation?.question).toBe("source");
    expect(s.runs).toHaveLength(0);

    s = ask(s, "Fetch from Income Tax Portal");
    expect(s.conversation?.question).toBe("connection");
    s = ask(s, "Don't connect to the portal");
    expect(s.conversation?.question).toBe("connection");
    expect(s.runs).toHaveLength(0);
  });

  it("guards stopped and stale operations and resumes exactly one run", () => {
    let s = ensureTdsConversation(INITIAL_TDS_CASE, data);
    const oldId = s.conversation!.pending!.id;
    s = pauseTdsThinking(s);
    expect(finishTdsThinking(s, oldId, data, at)).toBe(s);
    const resumed = resumeTdsThinking(s);
    expect(finishTdsThinking(resumed, oldId, data, at)).toBe(resumed);
    s = finish(resumed);
    expect(s.conversation?.question).toBe("customers");
    const result = sample();
    expect(result.runs).toHaveLength(1);
  });
  it("answers why Apex, scopes a report without changing the original run, and edits a selected draft", () => {
    let s = sample();
    s = ask(s, "Why is Apex short?");
    expect(s.conversation?.messages.at(-1)?.kind).toBe("evidence");
    expect(s.conversation?.messages.at(-1)?.text).toContain("₹6,000");
    s = ask(s, "Show only Apex");
    expect(s.conversation?.messages.at(-1)?.rowId).toBe("apex");
    expect(s.conversation?.messages.at(-1)?.kind).toBe("report");
    expect(s.runs[0].rows).toHaveLength(3);
    s = ask(s, "Draft a follow-up for Apex");
    expect(s.drafts).toHaveLength(1);
    s = ask(s, "Use Priya");
    expect(s.drafts[0].contactId).toBe("priya");
    const subject = s.drafts[0].subject;
    s = ask(s, "Make it shorter");
    expect(s.drafts[0].subject).toBe(subject);
    expect(s.drafts[0].contactId).toBe("priya");
    expect(s.drafts[0].message).toContain("INV-0981, INV-1004");
    s = ask(s, "Send it");
    expect(s.receipts).toHaveLength(0);
    s = sendTdsChatEmail(s, s.drafts[0].id, at, data);
    expect(s.receipts).toHaveLength(1);
    expect(s.conversation?.messages.at(-1)?.kind).toBe("receipt");
  });
  it("migrates saved cases once without losing their records", () => {
    const old = completeTdsRun({ ...INITIAL_TDS_CASE, stage: "running" }, at, data);
    const migrated = ensureTdsConversation(old, data);
    expect(migrated.runs).toBe(old.runs);
    expect(migrated.conversation?.messages.at(-1)?.runId).toBe("TDS-1");
    expect(ensureTdsConversation(migrated, data)).toBe(migrated);
  });
});
