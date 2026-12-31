import assert from "node:assert/strict";
import { test } from "node:test";
import { PROMISES, promiseFor } from "../lib/promises.ts";

test("every promise is short enough for two lines in each language", () => {
  for (const { reference, en, te } of PROMISES) {
    assert.ok(en.length <= 80, `${reference} English is too long`);
    assert.ok(te.length <= 75, `${reference} Telugu is too long`);
  }
});

test("promises are not repeated and one person always gets the same one", () => {
  assert.equal(new Set(PROMISES.map(({ reference }) => reference)).size, PROMISES.length);
  assert.equal(promiseFor("someone"), promiseFor("someone"));
});