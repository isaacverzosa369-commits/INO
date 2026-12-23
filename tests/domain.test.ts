import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  elapsed,
  clockIn,
  changeSession,
  manualSession,
  centavos,
  balance,
  dayKey,
} from "../src/domain.ts";
test("timestamp calculation excludes closed and active breaks, including overnight", () => {
  const start = Date.UTC(2026, 0, 1, 23);
  let records = clockIn([], start);
  records = changeSession(records, "break", start + 3600000);
  assert.equal(elapsed(records[0], start + 7200000), 3600000);
  records = changeSession(records, "resume", start + 7200000);
  records = changeSession(records, "out", start + 10800000);
  assert.equal(elapsed(records[0], start + 99999999), 7200000);
});
test("duplicate sessions and overlapping manual attendance are rejected", () => {
  const records = clockIn([], 1000);
  assert.throws(() => clockIn(records, 2000), /active/);
  assert.throws(() => manualSession(records, 500, 3000, 0, ""), /overlap/);
  assert.throws(() => changeSession(records, "resume", 3000), /No break/);
  assert.throws(() => changeSession(records, "out", 500), /device time/);
});
test("money parses exact centavos and rejects invalid values", () => {
  assert.equal(centavos("0.29") + centavos("0.01"), 30);
  for (const invalid of ["0", "-1", "1.001", "NaN", "1e3"])
    assert.throws(() => centavos(invalid));
  assert.equal(
    balance([
      {
        id: "1",
        date: "2026-01-01",
        kind: "income",
        amount: 1200000,
        category: "",
        note: "",
      },
      {
        id: "2",
        date: "2026-01-01",
        kind: "expense",
        amount: 525000,
        category: "",
        note: "",
      },
    ]),
    675000,
  );
});
test("date grouping uses Manila across UTC midnight boundaries", () => {
  assert.equal(dayKey(Date.UTC(2026, 0, 1, 17)), "2026-01-02");
});

test("long manual breaks are fully excluded and corrections retain record identity", async () => {
  const { correctSession, validateData, initialData } =
    await import("../src/domain.ts");
  const records = manualSession([], 1000, 36001000, 400, "Long break");
  assert.equal(elapsed(records[0]), 12000000);
  const corrected = correctSession(
    records,
    records[0].id,
    1000,
    36001000,
    60,
    "Corrected",
  );
  assert.equal(corrected[0].id, records[0].id);
  assert.equal(elapsed(corrected[0]), 32400000);
  assert.throws(
    () =>
      validateData({
        ...initialData,
        attendance: [...corrected, ...corrected],
      }),
    /duplicate/,
  );
  assert.throws(
    () =>
      validateData({
        ...initialData,
        transactions: [
          {
            id: "1",
            date: "2026-02-31",
            kind: "expense",
            amount: 100,
            category: "Food",
            note: "",
          },
        ],
      }),
    /invalid transactions/,
  );
});
