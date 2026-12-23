import { test } from "node:test";
import { strict as assert } from "node:assert";
import { initialData } from "../src/domain.ts";
import { sameWorkspace, syncDecision } from "../src/sync.ts";
test("offline changes upload only against their base revision", () => {
  const local = { ...initialData, _sync: { revision: 2, dirty: true } };
  assert.equal(
    syncDecision(local, { revision: 2, data: initialData }),
    "upload",
  );
  assert.equal(
    syncDecision(
      { ...local, settings: { ...local.settings, name: "Local" } },
      {
        revision: 3,
        data: {
          ...initialData,
          settings: { ...initialData.settings, name: "Cloud" },
        },
      },
    ),
    "conflict",
  );
  assert.equal(syncDecision(local, { revision: 3, data: initialData }), "pull");
});
test("clean caches pull new cloud data, and record ordering is immaterial", () => {
  assert.equal(
    syncDecision(
      { ...initialData, _sync: { revision: 2, dirty: false } },
      { revision: 3, data: initialData },
    ),
    "pull",
  );
  assert.equal(
    syncDecision(
      { ...initialData, _sync: { revision: 3, dirty: false } },
      { revision: 3, data: initialData },
    ),
    "none",
  );
  const a = {
      id: "a",
      date: "2026-01-01",
      title: "One",
      body: "",
      updatedAt: 1,
    },
    b = { ...a, id: "b", title: "Two" };
  assert.equal(
    sameWorkspace(
      { ...initialData, journals: [a, b] },
      {
        ...initialData,
        journals: [b, a],
        _sync: { revision: 20, dirty: false },
      },
    ),
    true,
  );
});
