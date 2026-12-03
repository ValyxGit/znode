import { describe, expect, it, vi } from "vitest";
import { applyOperationToDocument } from "./commitRecentOperation";

const original = {
  id: "inv1",
  number: "INV-001",
  status: "Draft",
  netPayable: 2500,
  currency: "INR",
  taxBreakdown: [{ label: "IGST", value: 450 }],
};
const other = { ...original, id: "inv2", number: "INV-002" };
const finalise = (record: typeof original) => ({ ...record, status: "Due" });

describe("applying a recent operation", () => {
  it("rejects a missing record without running the transform", () => {
    const rows = [original];
    const transform = vi.fn(finalise);
    const result = applyOperationToDocument(rows, "missing", JSON.stringify(original), transform);
    expect(result.rows).toBe(rows);
    expect(result.error).toBe("This document no longer exists.");
    expect(transform).not.toHaveBeenCalled();
  });

  it("rejects a document changed since enqueue, preserving the newer values", () => {
    const changed = { ...original, netPayable: 3000 };
    const rows = [changed, other];
    const transform = vi.fn(finalise);
    const result = applyOperationToDocument(rows, original.id, JSON.stringify(original), transform);
    expect(result.rows).toBe(rows);
    expect(result.rows[0].netPayable).toBe(3000);
    expect(result.error).toContain("changed after finalisation was requested");
    expect(transform).not.toHaveBeenCalled();
  });

  it("preserves the rows when validation in the transform fails", () => {
    const rows = [original, other];
    const result = applyOperationToDocument(rows, original.id, JSON.stringify(original), () => {
      throw new Error("Select a customer before finalising");
    });
    expect(result.rows).toBe(rows);
    expect(result.rows[0]).toBe(original);
    expect(result.error).toBe("Select a customer before finalising");
  });

  it("replaces only the requested record and preserves its financial snapshot", () => {
    const rows = [original, other];
    const result = applyOperationToDocument(rows, original.id, JSON.stringify(original), finalise);
    expect(result.error).toBeUndefined();
    expect(result.rows).not.toBe(rows);
    expect(result.rows[0]).toEqual({ ...original, status: "Due" });
    expect(result.rows[0].taxBreakdown).toBe(original.taxBreakdown);
    expect(result.rows[1]).toBe(other);
    expect(original.status).toBe("Draft");
  });
});
