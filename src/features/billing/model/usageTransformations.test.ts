import { describe, expect, it } from "vitest";
import {
  getJsonDiagnostic,
  legacyWorkspaceTransformations,
  migrateUsageTransformation,
  transformationApiName,
  validateUsageTransformation,
  type UsageTransformationDraft,
} from "./usageTransformations";

const draft: UsageTransformationDraft = {
  name: "Delivery usage",
  apiName: "delivery_usage",
  description: "Delivery imports",
  schemaJson: '{"mappings":[]}',
};

describe("usage transformation records", () => {
  it("migrates only the requested workspace and preserves the original bytes", () => {
    const schema = ' {\n "mappings": []\n} ';
    const legacy = { fynd: schema, other: '{"other":true}' };
    const first = legacyWorkspaceTransformations(legacy, "fynd");
    expect(first).toEqual([
      {
        id: "legacy-default",
        name: "Existing transformation",
        apiName: "existing_transformation",
        description: "",
        schemaJson: schema,
      },
    ]);
    expect(legacyWorkspaceTransformations(legacy, "fynd")).toEqual(first);
    expect(legacyWorkspaceTransformations(legacy, "new-workspace")).toEqual([]);
    expect(legacy.fynd).toBe(schema);
  });
  it("does not invent records for empty or malformed legacy storage", () => {
    for (const value of [null, [], 123, ""])
      expect(legacyWorkspaceTransformations(value, "fynd")).toEqual([]);
    expect(migrateUsageTransformation("  ")).toEqual([]);
  });
  it("retains invalid legacy JSON for repair rather than deleting it", () => {
    const [record] = migrateUsageTransformation("{broken");
    expect(record.schemaJson).toBe("{broken");
    expect(getJsonDiagnostic(record.schemaJson)).not.toBeNull();
  });
  it("rejects duplicate API names in the supplied workspace, excluding the edited record", () => {
    const records = [{ ...draft, id: "one" }];
    expect(validateUsageTransformation(draft, records).apiName).toContain("already in use");
    expect(
      validateUsageTransformation({ ...draft, name: "New display name" }, records, "one"),
    ).toEqual({});
    expect(validateUsageTransformation(draft, [])).toEqual({});
    expect(records[0].id).toBe("one");
  });
  it("validates required metadata, safe API identifiers and JSON independently", () => {
    expect(
      validateUsageTransformation(
        { ...draft, name: " ", apiName: "Bad Name", schemaJson: "{" },
        [],
      ),
    ).toEqual({
      name: "Enter a name.",
      apiName: expect.any(String),
      schemaJson: expect.any(String),
    });
    expect(validateUsageTransformation({ ...draft, schemaJson: " " }, []).schemaJson).toBe(
      "Enter a transformation schema.",
    );
    expect(validateUsageTransformation({ ...draft, description: "" }, [])).toEqual({});
  });
  it("generates snake_case API suggestions without changing the display name", () => {
    expect(transformationApiName("  Monthly Delivery — Usage  ")).toBe("monthly_delivery_usage");
    expect(transformationApiName("!!!")).toBe("");
  });
});
