import { NextResponse } from "next/server";
import { connectToDatabase, logServerError } from "@/lib/mongodb";
import { promiseFor } from "@/lib/promises";
import { createDeleteToken, isRateLimited, isSameOrigin, readDeleteToken } from "@/lib/security";
import type { PromiseCard } from "@/lib/types";
import { firstNameOf, personKey, validateDetails, type FieldErrors } from "@/lib/validation";
import { ensureOnePerPerson, PromiseCardUser, SAME_NAME } from "@/models/PromiseCardUser";

// There is deliberately no GET handler: visitor records are never readable here.

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BODY_BYTES = 4096;
const NO_STORE = { "Cache-Control": "no-store" };

function fail(status: number, message: string, errors?: FieldErrors) {
  return NextResponse.json({ message, errors }, { status, headers: NO_STORE });
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return null;
  try {
    const text = await request.text();
    if (Buffer.byteLength(text) > MAX_BODY_BYTES) return null;
    const body = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return fail(403, "Please submit the form on our website.");

  const body = await readJson(request);
  // cbk_hp is a hidden field that people never see. Only bots fill it in.
  if (!body || body.cbk_hp) return fail(400, "We couldn't read your details. Please try again.");

  const result = validateDetails(body);
  if (!result.ok) return fail(422, "Please check the highlighted details.", result.errors);

  try {
    await connectToDatabase();
    // Generous, because mobile networks put many people behind one IP address.
    if (await isRateLimited(request.headers, "submit", 30, 600)) {
      return fail(429, "Too many cards were requested from your network. Please try again in 10 minutes.");
    }

    await ensureOnePerPerson();
    const { fullName, dateOfBirth } = result.data;
    const card: PromiseCard = {
      firstName: firstNameOf(fullName),
      promise: promiseFor(personKey(fullName, dateOfBirth)),
      deleteToken: null,
    };

    try {
      const user = await PromiseCardUser.create(result.data);
      card.deleteToken = createDeleteToken(user._id.toString());
      return NextResponse.json(card, { status: 201, headers: NO_STORE });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      // Already registered: same card, no second record. No delete token either,
      // because knowing someone's name and birthday must not let you delete them.
      const first = await PromiseCardUser.findOne({ fullName, dateOfBirth }, { fullName: 1 })
        .collation(SAME_NAME)
        .lean();
      // Spell the name as first registered, so it really is the same card.
      if (first) card.firstName = firstNameOf(first.fullName);
      return NextResponse.json({ ...card, alreadyMade: true }, { headers: NO_STORE });
    }
  } catch (error) {
    logServerError("promise-card:save", error);
    return fail(503, "We couldn't save your details just now. Please try again.");
  }
}

/** Lets a visitor delete the record they created, using their signed token. */
export async function DELETE(request: Request) {
  if (!isSameOrigin(request.headers)) return fail(403, "Please use the delete button on our website.");

  const body = await readJson(request);
  const id = readDeleteToken(body?.token);
  if (!id) return fail(400, "We couldn't verify this deletion request.");

  try {
    await connectToDatabase();
    if (await isRateLimited(request.headers, "delete", 30, 600)) {
      return fail(429, "Too many requests. Please try again in 10 minutes.");
    }
    await PromiseCardUser.deleteOne({ _id: id });
    return NextResponse.json({ deleted: true }, { headers: NO_STORE });
  } catch (error) {
    logServerError("promise-card:delete", error);
    return fail(503, "We couldn't delete your details just now. Please try again.");
  }
}
