"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, isAdminConfigured, requireAdmin, startSession, verifyPassword } from "@/lib/admin";
import { connectToDatabase, logServerError } from "@/lib/mongodb";
import { isRateLimited } from "@/lib/security";
import { PromiseCardUser } from "@/models/PromiseCardUser";

export type LoginState = { error: string } | null;

export async function login(_previous: LoginState, form: FormData): Promise<LoginState> {
  if (!isAdminConfigured()) return { error: "Admin access isn't set up on this server." };

  try {
    if (await isRateLimited(await headers(), "admin-login", 5, 900)) {
      return { error: "Too many attempts. Try again in 15 minutes." };
    }
  } catch (error) {
    logServerError("admin:login", error);
    return { error: "The database can't be reached. Try again shortly." };
  }

  if (!(await verifyPassword(String(form.get("password") ?? "")))) {
    return { error: "That password isn't right." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

export async function deleteRecord(form: FormData): Promise<void> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (!/^[a-f0-9]{24}$/.test(id)) return;
  await connectToDatabase();
  await PromiseCardUser.deleteOne({ _id: id });
  revalidatePath("/admin");
}
