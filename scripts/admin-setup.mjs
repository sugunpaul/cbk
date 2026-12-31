// Prints the environment variables for the admin area. Nothing is saved or sent.
// Usage: npm run admin:setup
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const terminal = createInterface({ input: process.stdin, output: process.stdout });
const password = await terminal.question("Choose an admin password (12 characters or more): ");
terminal.close();

if (password.length < 12 || password.length > 200) {
  console.error("The password must be 12 to 200 characters long.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64).toString("hex");

console.log("\nAdd these lines to .env.local and to your Vercel project settings:\n");
console.log(`APP_SECRET=${randomBytes(32).toString("hex")}`);
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${hash}`);
console.log("\nIf APP_SECRET is already set, keep the old value: visitors' delete buttons depend on it.");
