import { describe, expect, it } from "vitest";
import { resolveTdsBrowserTurn } from "./tdsBrowserTurn";
import type { TdsLiveMessage } from "./tdsLiveContract";

const october = { start: "2026-10-01", end: "2026-10-31" };
const puma = ["Puma Sports India Pvt Ltd"];
const starter: TdsLiveMessage = { role: "user", content: "Reconcile TDS" };
const context = {
  messages: [starter],
  scope: null,
  hasComparison: false,
  awaitingCustomers: false,
  hasStatement: false,
  hasDeductions: () => true,
  customerName: (name: string) => name,
  workspaceCustomerCount: 2,
};

describe("TDS workflow inputs", () => {
  it("prompts for dates and carries the saved customers directly to the statement step", () => {
    const workflowDefaults = { customers: puma };

    expect(resolveTdsBrowserTurn({ ...context, workflowDefaults })).toMatchObject({
      kind: "date_range",
      text: "Which period should I use for Puma Sports India Pvt Ltd?",
    });

    expect(
      resolveTdsBrowserTurn({
        ...context,
        messages: [
          starter,
          { role: "user", content: "Use 2026-11-01 through 2026-11-30 for the reconciliation." },
        ],
        workflowDefaults,
      }),
    ).toMatchObject({
      kind: "comparison_source",
      scope: { start: "2026-11-01", end: "2026-11-30", customers: puma },
    });
  });

  it("reuses a fixed period and prompts for customers if they were deferred", () => {
    const workflowDefaults = { period: october };

    expect(resolveTdsBrowserTurn({ ...context, workflowDefaults })).toMatchObject({
      kind: "customer_scope",
      period: october,
    });

    expect(
      resolveTdsBrowserTurn({
        ...context,
        messages: [starter, { role: "user", content: "Reconcile for all customers." }],
        awaitingCustomers: true,
        customerSelection: "all",
        workflowDefaults,
      }),
    ).toMatchObject({
      kind: "comparison_source",
      scope: { ...october, customers: "all" },
    });
  });

  it("preserves fixed scopes stored by earlier workflows", () => {
    const scope = { ...october, customers: puma };

    expect(resolveTdsBrowserTurn({ ...context, scope })).toMatchObject({
      kind: "comparison_source",
      scope,
    });
  });
});
