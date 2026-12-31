import assert from "node:assert/strict";
import { test } from "node:test";
import { firstNameOf, personKey, validateDetails } from "../lib/validation.ts";

const now = new Date("2027-01-01T06:00:00Z");
const good = { fullName: "Sugun Paul", dateOfBirth: "1998-04-12", location: "Vijayawada", consentGiven: true };
const errorsFor = (change: object) => {
  const result = validateDetails({ ...good, ...change }, now);
  return result.ok ? [] : Object.keys(result.errors);
};

test("accepts English and Telugu details", () => {
  assert.deepEqual(errorsFor({}), []);
  assert.deepEqual(errorsFor({ fullName: "డి. సుగుణ్ పాల్", location: "రాజమండ్రి" }), []);
  assert.deepEqual(errorsFor({ fullName: "Mary-Ann O'Neil", location: "D.No 12/4, Guntur (Rural)" }), []);
});

test("cleans up spacing", () => {
  const result = validateDetails({ ...good, fullName: "  Sugun \n  Paul " }, now);
  assert.equal(result.ok && result.data.fullName, "Sugun Paul");
});

test("rejects empty and malformed submissions", () => {
  for (const input of [null, undefined, "x", 5, [], {}]) {
    const result = validateDetails(input, now);
    assert.equal(result.ok, false);
    assert.equal(!result.ok && Object.keys(result.errors).length, 4);
  }
  assert.deepEqual(errorsFor({ fullName: { $gt: "" } }), ["fullName"]);
  assert.deepEqual(errorsFor({ fullName: "<script>" }), ["fullName"]);
  assert.deepEqual(errorsFor({ fullName: "..." }), ["fullName"]);
  assert.deepEqual(errorsFor({ fullName: "a".repeat(81) }), ["fullName"]);
  assert.deepEqual(errorsFor({ location: "12345" }), ["location"]);
  assert.deepEqual(errorsFor({ location: "a".repeat(101) }), ["location"]);
});

test("checks the date of birth", () => {
  for (const dateOfBirth of ["2027-01-02", "2001-02-30", "1899-12-31", "12/04/1998", "", 0, ["1998-04-12"]]) {
    assert.deepEqual(errorsFor({ dateOfBirth }), ["dateOfBirth"], String(dateOfBirth));
  }
  assert.deepEqual(errorsFor({ dateOfBirth: "2027-01-01" }), []);
  assert.deepEqual(errorsFor({ dateOfBirth: "2000-02-29" }), []);
});

test("requires consent to be exactly true", () => {
  for (const consentGiven of [false, "true", 1, undefined]) {
    assert.deepEqual(errorsFor({ consentGiven }), ["consentGiven"]);
  }
});

test("picks a first name and skips initials", () => {
  assert.equal(firstNameOf("Sugun Paul"), "Sugun");
  assert.equal(firstNameOf("D. Sugun Paul"), "Sugun");
  assert.equal(firstNameOf("D.Sugun Paul"), "Sugun");
  assert.equal(firstNameOf("K V Ramana"), "Ramana");
  assert.equal(firstNameOf("డి. సుగుణ్"), "సుగుణ్");
  assert.equal(firstNameOf("A B"), "A B");
});

test("recognises the same person however the name is typed", () => {
  const born = new Date("1998-04-12");
  assert.equal(personKey("D. Sugun Paul", born), personKey("d sugun  PAUL", born));
  assert.notEqual(personKey("Sugun Paul", born), personKey("Sugun Paul", new Date("1998-04-13")));
  assert.notEqual(personKey("సుగుణ్", born), personKey("సుగుణ", born));
});
