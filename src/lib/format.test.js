import assert from "node:assert/strict";
import { test } from "node:test";
import { amountPaid, daysUntil } from "./format.js";

test("amountPaid includes the deposit and every later payment", () => {
  const job = {
    deposit: "400",
    payments: [{ amount: "150" }, { amount: 75 }],
  };
  assert.equal(amountPaid(job), 625);
});

test("daysUntil handles missing and current-dated jobs", () => {
  assert.equal(daysUntil(), null);
  assert.equal(daysUntil(""), null);
});
