import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { useHindwareIsolatedState, useWorkspacePersistedState } from "./useWorkspacePersistedState";

function storageWith(values: Record<string, unknown>) {
  const entries = new Map(
    Object.entries(values).map(([key, value]) => ["valyx:v1:" + key, JSON.stringify(value)]),
  );
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage: storage });
  return storage;
}

function Collection({
  workspaceId,
  collection = "contracts",
}: {
  workspaceId: string;
  collection?: string;
}) {
  const [records] = useHindwareIsolatedState(collection, workspaceId, ["sample"], []);
  return <div>{Array.isArray(records) ? records.join(",") : ""}</div>;
}

afterEach(() => vi.unstubAllGlobals());

describe("Hindware isolation", () => {
  it.each(["contracts", "customFields", "contractActivity", "customFieldValues"])(
    "preserves the original %s storage for every other workspace",
    (collection) => {
      const storage = storageWith({ [collection]: ["saved-edit"] });
      const before = storage.getItem("valyx:v1:" + collection);
      expect(
        renderToStaticMarkup(<Collection workspaceId="hindware" collection={collection} />),
      ).toBe("<div></div>");
      for (const workspaceId of [
        "fynd",
        "agi",
        "diptab",
        "clickpost",
        "amaze",
        "bhawar",
        "movving",
        "qed",
      ]) {
        expect(
          renderToStaticMarkup(<Collection workspaceId={workspaceId} collection={collection} />),
        ).toBe("<div>saved-edit</div>");
      }
      expect(storage.getItem("valyx:v1:" + collection)).toBe(before);
    },
  );

  it("keeps new Hindware records after the one-time reset", () => {
    const storage = storageWith({
      contracts: ["other-workspace"],
      contractsByWorkspaceV1: { hindware: ["old-seed"] },
    });
    expect(renderToStaticMarkup(<Collection workspaceId="hindware" />)).toBe("<div></div>");
    storage.setItem(
      "valyx:v1:contractsByWorkspaceV1",
      JSON.stringify({ hindware: ["new-contract"] }),
    );
    expect(renderToStaticMarkup(<Collection workspaceId="hindware" />)).toBe(
      "<div>new-contract</div>",
    );
    expect(renderToStaticMarkup(<Collection workspaceId="fynd" />)).toBe(
      "<div>other-workspace</div>",
    );
  });

  it("retains edits inside existing workspace maps", () => {
    const values = { hindware: ["seed"], fynd: ["fynd-edit"], agi: ["agi-edit"] };
    const storage = storageWith({ productsByCustomerV1: values });
    function Products({ workspaceId }: { workspaceId: string }) {
      const [rows] = useWorkspacePersistedState("productsByCustomerV1", workspaceId, ["sample"]);
      return <div>{rows.join(",")}</div>;
    }
    expect(renderToStaticMarkup(<Products workspaceId="hindware" />)).toBe("<div></div>");
    expect(renderToStaticMarkup(<Products workspaceId="fynd" />)).toBe("<div>fynd-edit</div>");
    expect(renderToStaticMarkup(<Products workspaceId="agi" />)).toBe("<div>agi-edit</div>");
    expect(JSON.parse(storage.getItem("valyx:v1:productsByCustomerV1")!)).toEqual({
      ...values,
      hindware: [],
    });
  });
});
