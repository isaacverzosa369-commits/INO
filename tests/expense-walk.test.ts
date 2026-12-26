import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  purchaseWalk,
  replayCue,
  walkPosition,
  expenseWalkFrame,
  expenseWalkPayments,
  expenseWalkRoute,
} from "../src/expenseWalk.ts";

test("the walker slows into every payment without overshooting or reversing", () => {
  const stops = expenseWalkPayments("2026-10-18");
  const duration = stops.length * 4500;
  let previous = 0;
  for (let ms = 0; ms <= duration; ms++) {
    const cue = replayCue(ms / duration, stops, false);
    const end = stops[cue.index].progress;
    assert.ok(cue.position <= end, "passed the next payment at " + ms);
    if (cue.count > cue.index) assert.equal(cue.position, end);
    const distance = walkPosition(cue.position).routeFraction;
    assert.ok(distance >= previous, "moved backward at " + ms);
    assert.ok(distance - previous < 0.001, "jumped forward at " + ms);
    previous = distance;
  }
  assert.equal(previous, 1);
});

test("expense replay totals occur at payment stops and reverse when scrubbing", () => {
  const date = "2026-10-18";
  assert.equal(expenseWalkFrame(date, 0).total, 0);
  assert.equal(expenseWalkFrame(date, 1).total, 13430);
  for (const payment of expenseWalkPayments(date)) {
    const progress = payment.progress;
    assert.deepEqual(
      expenseWalkFrame(date, progress).coordinate,
      expenseWalkRoute[payment.index],
    );
    assert.ok(
      expenseWalkFrame(date, progress).payments.some(
        (p) => p.id === payment.id,
      ),
    );
    assert.ok(
      !expenseWalkFrame(date, progress - 0.001).payments.some(
        (p) => p.id === payment.id,
      ),
    );
  }
  assert.ok(
    expenseWalkFrame(date, 0.4).total < expenseWalkFrame(date, 0.8).total,
  );
  assert.deepEqual(expenseWalkFrame(date, -1).coordinate, [
    ...expenseWalkRoute[0],
  ]);
  assert.deepEqual(expenseWalkFrame(date, 2).coordinate, [
    ...expenseWalkRoute.at(-1)!,
  ]);
  assert.equal(expenseWalkFrame(date, 0).time, "09:15");
  assert.equal(expenseWalkFrame(date, 1).time, "20:40");
});

test("replay uses only saved expense pins in Manila purchase order", () => {
  const date = "2026-12-26";
  const a = {
    id: "a",
    kind: "expense" as const,
    date,
    amount: 500,
    category: "Food",
    note: "Lunch",
    pin: { lat: 14.6, lon: 121, time: "12:15" },
  };
  const walk = purchaseWalk(date, [
    { ...a, id: "b", pin: { ...a.pin, time: "09:00" }, amount: 200 },
    a,
    { ...a, id: "c", kind: "income" },
    { ...a, id: "d", pin: undefined },
    { ...a, id: "e", date: "2026-12-25" },
  ])!;
  assert.equal(walk.frame(0).total, 200);
  assert.equal(walk.frame(1).total, 700);
  assert.equal(walk.frame(1).time, "12:15");
  assert.equal(walk.payments.length, 2);
  assert.equal(purchaseWalk(date, []), null);
});

test("camera settles, reveals a payment, updates the total and leaves the pin behind", () => {
  const payments = expenseWalkPayments("2026-10-18");
  const at = (ms: number) =>
    replayCue(ms / (4500 * payments.length), payments, false);
  assert.equal(at(500).position, 0);
  assert.equal(at(1900).count, 0);
  assert.equal(at(2150).expanded, true);
  assert.equal(at(2150).paid, false);
  assert.equal(at(2750).paid, true);
  assert.equal(at(2750).focus, 1);
  assert.equal(at(4200).expanded, false);
  assert.equal(at(4200).position, payments[0].progress);
  assert.ok(at(4800).position > payments[0].progress);
  assert.equal(at(31500).count, 7);
  assert.equal(at(31500).done, true);
  assert.equal(at(31500).focus, 0);
});
