// Runs the API and browser tests against a production build. Usage: npm run test:e2e
//
// Needs a local MongoDB and Google Chrome. Every run uses its own temporary
// database and removes it afterwards; the real one is never touched.
import { spawn } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

const root = fileURLToPath(new URL("../../", import.meta.url));
const next = `${root}node_modules/next/dist/bin/next`;
const host = process.env.TEST_MONGODB_HOST ?? "mongodb://127.0.0.1:27017";
const database = `cbk_e2e_${randomBytes(4).toString("hex")}`;
const password = randomBytes(12).toString("hex");
const salt = randomBytes(16);

const env = {
  ...process.env,
  MONGODB_URI: `${host}/${database}`,
  APP_SECRET: randomBytes(32).toString("hex"),
  ADMIN_PASSWORD_HASH: `scrypt:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`,
};
// The second server points at a database that does not exist.
const downEnv = { ...env, MONGODB_URI: "mongodb://user:SECRETPW@127.0.0.1:1/none" };
const testEnv = {
  ...env,
  BASE_URL: "http://localhost:3311",
  DOWN_URL: "http://localhost:3312",
  ADMIN_PASSWORD: password,
};

function run(args, childEnv) {
  return new Promise((resolve) => {
    let output = "";
    const child = spawn(process.execPath, args, { cwd: root, env: childEnv });
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("close", (code) => resolve({ code, output }));
  });
}

async function waitFor(url) {
  for (let i = 0; i < 80; i++) {
    try {
      return await fetch(url);
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`${url} did not start`);
}

const servers = [];
let failed = false;
const connection = await mongoose.createConnection(`${host}/${database}`, { serverSelectionTimeoutMS: 5000 }).asPromise();

try {
  for (const url of [testEnv.BASE_URL, testEnv.DOWN_URL]) {
    const busy = await fetch(url).then(() => true, () => false);
    if (busy) throw new Error(`${url} is already in use. Stop that program and try again.`);
  }

  console.log("Building...");
  const build = await run([next, "build"], env);
  if (build.code !== 0) throw new Error(build.output);

  await connection.collection("promise_card_users").insertMany(
    Array.from({ length: 30 }, (_, i) => ({
      fullName: `Seed Person ${String(i).padStart(2, "0")}`,
      dateOfBirth: new Date("1995-03-01"),
      location: "Vijayawada",
      consentGiven: true,
      createdAt: new Date(Date.now() - i * 3_600_000),
    })),
  );

  for (const [port, serverEnv] of [["3311", env], ["3312", downEnv]]) {
    servers.push(spawn(process.execPath, [next, "start", "-p", port], { cwd: root, env: serverEnv, stdio: "ignore" }));
  }
  await Promise.all([waitFor(testEnv.BASE_URL), waitFor(testEnv.DOWN_URL)]);

  const suites = [
    ["api.mjs"],
    ["browser.mjs", "android", "journey"],
    ["browser.mjs", "iphone", "journey"],
    ["browser.mjs", "desktop", "journey"],
    ["browser.mjs", "iphone", "card"],
    ["browser.mjs", "desktop", "card"],
    ["browser.mjs", "desktop", "admin"],
  ];
  const results = await Promise.all(suites.map(([file, ...args]) => run([`tests/e2e/${file}`, ...args], testEnv)));
  results.forEach(({ code, output }, i) => {
    if (code !== 0) failed = true;
    console.log(`\n${suites[i].join(" ")}\n${output.trimEnd()}`);
  });
} catch (error) {
  failed = true;
  console.error(error.message);
} finally {
  servers.forEach((server) => server.kill());
  await connection.dropDatabase();
  await connection.close();
}

console.log(failed ? "\nSOME TESTS FAILED" : "\nALL TESTS PASSED");
process.exit(failed ? 1 : 0);
