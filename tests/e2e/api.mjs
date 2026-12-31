// API and security tests. Started by run.mjs.
import mongoose from "mongoose";
import { check } from "./check.mjs";

const { BASE_URL, DOWN_URL, MONGODB_URI } = process.env;
const connection = await mongoose.createConnection(MONGODB_URI).asPromise();
const users = connection.collection("promise_card_users");
const limits = connection.collection("rate_limits");
const person = { fullName: "Api Tester", dateOfBirth: "1990-05-06", location: "Guntur", consentGiven: true };

async function send(body, { base = BASE_URL, ip = "10.0.0.1", method = "POST", headers = {} } = {}) {
  const response = await fetch(`${base}/api/promise-card`, {
    method,
    headers: { "content-type": "application/json", "x-real-ip": ip, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, text, json: text.startsWith("{") ? JSON.parse(text) : {} };
}

// Saving
const saved = await send(person);
const record = await users.findOne({ fullName: "Api Tester" });
check("saves and returns a promise", saved.status === 201 && Boolean(saved.json.promise?.te), saved.text);
check("response has no birthday, location or surname", !/1990|Guntur|Tester/.test(saved.text));
check(
  "record has exactly the agreed fields",
  Object.keys(record ?? {}).sort().join() === "_id,consentGiven,createdAt,dateOfBirth,fullName,location" &&
    record.dateOfBirth instanceof Date && record.createdAt instanceof Date,
);

// Rejected submissions
const total = await users.countDocuments();
for (const [name, change] of [
  ["future date", { dateOfBirth: "2099-01-01" }],
  ["impossible date", { dateOfBirth: "2001-02-30" }],
  ["missing consent", { consentGiven: false }],
  ["database operator as a name", { fullName: { $ne: null } }],
  ["code as a name", { fullName: "<script>alert(1)</script>" }],
  ["very long location", { location: "a".repeat(500) }],
]) {
  const result = await send({ ...person, ...change });
  check(`rejects ${name}`, result.status === 422 && !result.json.promise, result.text);
}
check("rejects an empty form", (await send({})).status === 422);
check("rejects broken JSON", (await send("{oops")).status === 400);
check("rejects an oversized request", (await send({ ...person, extra: "x".repeat(6000) })).status === 400);
check("rejects bots that fill the hidden field", (await send({ ...person, cbk_hp: "x" })).status === 400);
check("rejects other websites", (await send(person, { headers: { origin: "https://evil.example" } })).status === 403);
check("rejected submissions save nothing", (await users.countDocuments()) === total);

// One card per person
const ip = "10.0.0.2";
const repeat = { ...person, fullName: "D. Repeat Visitor" };
const first = await send(repeat, { ip });
for (const [name, change] of [
  ["same details", {}],
  ["name typed differently", { fullName: "d repeat VISITOR" }],
  ["different location", { location: "Another Town" }],
]) {
  const { status, json } = await send({ ...repeat, ...change }, { ip });
  check(
    `gives the same card again: ${name}`,
    status === 200 && json.alreadyMade && json.deleteToken === null &&
      json.firstName === "Repeat" && json.promise.reference === first.json.promise.reference,
    JSON.stringify(json),
  );
}
check("repeat visits add no records", (await users.countDocuments({ fullName: /repeat/i })) === 1);

const race = await Promise.all(Array.from({ length: 6 }, () => send({ ...person, fullName: "Race Person" }, { ip })));
check(
  "six submissions at once make one record",
  race.filter((r) => r.status === 201).length === 1 && race.filter((r) => r.status === 200).length === 5 &&
    (await users.countDocuments({ fullName: "Race Person" })) === 1,
);
check("same name with another birthday is a new person", (await send({ ...repeat, dateOfBirth: "1991-01-01" }, { ip })).status === 201);
const telugu = await Promise.all(["సుగుణ్", "సుగుణ"].map((fullName) => send({ ...person, fullName }, { ip })));
check("similar Telugu names stay separate", telugu.every((r) => r.status === 201));

// Deleting
const token = first.json.deleteToken;
const forged = token.slice(0, -4) + (token.endsWith("AAAA") ? "BBBB" : "AAAA");
check("refuses a forged delete request", (await send({ token: forged }, { ip, method: "DELETE" })).status === 400);
const recordId = new mongoose.Types.ObjectId(token.split(".")[0]);
check("forged request deleted nothing", (await users.countDocuments({ _id: recordId })) === 1);
check("deletes the visitor's own record", (await send({ token }, { ip, method: "DELETE" })).status === 200 && (await users.countDocuments({ _id: recordId })) === 0);
const again = await send(repeat, { ip });
check("deleting and retrying gives the same verse", again.json.promise?.reference === first.json.promise.reference);

// Limits, privacy and failures. The count restarts every 10 minutes, so if that is
// about to happen, wait for it rather than have it reset in the middle of the test.
const untilReset = 600_000 - (Date.now() % 600_000);
if (untilReset < 8000) await new Promise((resolve) => setTimeout(resolve, untilReset + 200));
const flood = [];
for (const batch of [0, 1]) {
  const results = await Promise.all(
    Array.from({ length: 16 }, (_, i) =>
      send({ ...person, fullName: `Flood ${String.fromCharCode(65 + batch)}${String.fromCharCode(65 + i)}` }, { ip: "10.9.9.9" }),
    ),
  );
  flood.push(...results);
}
check("allows 30 cards per network, then stops", flood.filter((r) => r.status === 201).length === 30 && flood.filter((r) => r.status === 429).length === 2, flood.map((r) => r.status).join());
check("network addresses are stored scrambled", !JSON.stringify(await limits.find().toArray()).includes("10.9.9.9"));
check("scrambled addresses expire by themselves", (await limits.indexes()).some((index) => index.expireAfterSeconds === 0));
check("visitor records can't be read", (await fetch(`${BASE_URL}/api/promise-card`)).status === 405);

const down = await send(person, { base: DOWN_URL });
check("database down: no card and no internal details", down.status === 503 && !down.json.promise && !/SECRETPW|127\.0|mongo/i.test(down.text), down.text);

for (const [name, headers] of [
  ["a visitor", {}],
  ["a forged session", { cookie: `cbk_admin=9999999999999.${"A".repeat(43)}` }],
]) {
  const response = await fetch(`${BASE_URL}/admin?q=Seed`, { redirect: "manual", headers });
  check(`dashboard is locked for ${name}`, response.status === 307 && !(await response.text()).includes("Seed Person"));
}

await connection.close();
