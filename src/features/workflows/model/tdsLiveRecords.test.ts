import { describe, expect, it } from "vitest";
import { compareTdsFiles, readTdsCreditFile, readTdsDeductionFile } from "./tdsLiveRecords";

const deductions = `amount_inr,customer_name,tan,id,date,invoice
1000.07,"Harbor, Ltd",ABCD12345E,ledger-1,2025-07-01,INV-42
55.99,"Harbor, Ltd",ABCD12345E,ledger-2,2025-07-30,INV-43
99.00,"Field Services",EFGH12345I,ledger-3,2025-08-01,INV-44`;
const statement = `id,tan,date,amount_inr
st-1,ABCD12345E,2025-07-30,65.09

st-2,EFGH12345I,2025-07-31,22.04
st-3,IJKL12345M,2025-07-31,17.20
st-4,ABCD12345E,2025-08-01,936.00`;
const scope = { start: "2025-07-01", end: "2025-07-31", customers: "all" as const };

describe("uploaded TDS records", () => {
  it("preserves source rows and derives amounts and unmatched credits from the files", () => {
    const run = compareTdsFiles(
      scope,
      readTdsDeductionFile("books.csv", deductions),
      readTdsCreditFile("statement.csv", statement),
    );
    expect(run.rows).toMatchObject([
      { expected: 105606, credited: 6509, difference: 99097, status: "Short credit" },
    ]);
    expect(run.rows[0].customer.name).toBe("Harbor, Ltd");
    expect(run.rows[0].deductions.map((row) => row.sourceRow)).toEqual([2, 3]);
    expect(run.unassigned.map((row) => [row.id, row.sourceRow])).toEqual([
      ["st-2", 4],
      ["st-3", 5],
    ]);
  });

  it("accepts empty credit exports and rejects invalid or ambiguous source records", () => {
    expect(readTdsCreditFile("statement.csv", "id,tan,date,amount_inr").credits).toEqual([]);
    expect(() => readTdsCreditFile("statement.csv", statement.replace("st-2", "st-1"))).toThrow(
      /unique record ID/,
    );
    expect(() =>
      readTdsCreditFile("statement.csv", statement.replace("2025-07-30", "2025-02-30")),
    ).toThrow(/valid YYYY-MM-DD/);
    expect(() =>
      readTdsDeductionFile(
        "books.csv",
        deductions.replace('Field Services",EFGH12345I', 'Field Services",ABCD12345E'),
      ),
    ).toThrow(/conflicting customer/);
  });

  it("requires the requested customer to resolve and limits credits to the selected scope", () => {
    const books = readTdsDeductionFile("books.csv", deductions);
    const credits = readTdsCreditFile("statement.csv", statement);
    expect(() => compareTdsFiles({ ...scope, customers: ["Unknown"] }, books, credits)).toThrow(
      /not found/,
    );
    const run = compareTdsFiles({ ...scope, customers: ["Harbor, Ltd"] }, books, credits);
    expect(run.rows).toHaveLength(1);
    expect(run.unassigned).toHaveLength(0);
  });
});
