import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { connectToDatabase } from "./mongodb";

export function sign(secret: string, value: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** APP_SECRET, or null when it is missing or too short to be safe. */
export function appSecret(): string | null {
  const secret = process.env.APP_SECRET ?? "";
  return secret.length >= 32 ? secret : null;
}

// --- Self-service deletion ---------------------------------------------------

export function createDeleteToken(id: string): string | null {
  const secret = appSecret();
  return secret && `${id}.${sign(secret, `delete:${id}`)}`;
}

/** Returns the record id if the token is genuine. */
export function readDeleteToken(token: unknown): string | null {
  const secret = appSecret();
  if (!secret || typeof token !== "string") return null;
  const match = /^([a-f0-9]{24})\.([\w-]{43})$/.exec(token);
  if (!match) return null;
  return safeEqual(match[2], sign(secret, `delete:${match[1]}`)) ? match[1] : null;
}

// --- Request checks ----------------------------------------------------------

export function isSameOrigin(headers: Headers): boolean {
  const origin = headers.get("origin");
  if (!origin) return headers.get("sec-fetch-site") !== "cross-site";
  try {
    const host = headers.get("x-forwarded-host") ?? headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function clientIp(headers: Headers): string {
  // Vercel sets the first two itself, so visitors cannot forge them there.
  return (
    headers.get("x-vercel-forwarded-for") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

// --- Rate limiting -----------------------------------------------------------

type RateLimitDoc = { _id: string; count: number; expiresAt: Date };
let ttlIndexReady = false;

/**
 * Fixed-window counter kept in MongoDB, because serverless instances do not
 * share memory. IPs are stored only as keyed hashes and expire by themselves.
 * Returns true when the caller is over the limit.
 */
export async function isRateLimited(
  headers: Headers,
  scope: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const { connection } = await connectToDatabase();
  const collection = connection.collection<RateLimitDoc>("rate_limits");
  if (!ttlIndexReady) {
    await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    ttlIndexReady = true;
  }

  const key = appSecret() ?? process.env.MONGODB_URI ?? "";
  const windowMs = windowSeconds * 1000;
  const window = Math.floor(Date.now() / windowMs);
  const _id = `${scope}:${window}:${sign(key, clientIp(headers))}`;

  const increment = () =>
    collection.findOneAndUpdate(
      { _id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) } },
      { upsert: true, returnDocument: "after" },
    );

  // Two simultaneous first requests can race on the upsert; the second try wins.
  const doc = await increment().catch(increment);
  return (doc?.count ?? 1) > limit;
}
