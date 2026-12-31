import "server-only";
import { scrypt, type BinaryLike } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { appSecret, safeEqual, sign } from "./security";

const COOKIE = "cbk_admin";
const SESSION_HOURS = 8;
const scryptAsync = promisify(scrypt) as (
  password: BinaryLike,
  salt: BinaryLike,
  length: number,
) => Promise<Buffer>;

function config() {
  const secret = appSecret();
  const match = /^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(process.env.ADMIN_PASSWORD_HASH ?? "");
  if (!secret || !match) return null;
  // Including the hash means changing the password ends every open session.
  return { salt: match[1], hash: match[2], sessionKey: `${secret}:${match[2]}` };
}

/** Without both variables the admin area stays locked for everyone. */
export function isAdminConfigured(): boolean {
  return config() !== null;
}

export async function verifyPassword(password: string): Promise<boolean> {
  const settings = config();
  if (!settings || !password || password.length > 200) return false;
  const derived = await scryptAsync(password, Buffer.from(settings.salt, "hex"), 64);
  return safeEqual(derived.toString("hex"), settings.hash);
}

export async function startSession(): Promise<void> {
  const settings = config();
  if (!settings) return;
  const expires = Date.now() + SESSION_HOURS * 3_600_000;
  (await cookies()).set(COOKIE, `${expires}.${sign(settings.sessionKey, `admin:${expires}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    expires: new Date(expires),
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin(): Promise<boolean> {
  const settings = config();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!settings || !value) return false;
  const [expires, signature] = value.split(".");
  if (!/^\d+$/.test(expires) || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(settings.sessionKey, `admin:${expires}`));
}

/** Call at the top of every admin page and action, before touching data. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
