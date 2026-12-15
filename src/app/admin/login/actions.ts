"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { DUMMY_HASH, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

const schema = z.object({ email: z.string().trim().email().max(200), password: z.string().min(1).max(200) });

export interface LoginState {
  error?: string;
  /** Echoed back because React clears the form after an action, and re-typing the email is annoying. */
  email?: string;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  // Same message for every failure: never reveal whether an email exists.
  const typedEmail = String(formData.get("email") ?? "").slice(0, 200);
  const generic = { error: "Incorrect email or password.", email: typedEmail };
  if (!parsed.success) return generic;

  const email = parsed.data.email.toLowerCase();
  const key = `login:${await getClientIp()}:${email}`;
  const rl = rateLimit(key, 5, 15 * 60_000);
  if (!rl.ok) {
    return { error: `Too many attempts. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minute(s).`, email: typedEmail };
  }

  const user = await getDb().findStaffByEmail(email);
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return generic;

  resetRateLimit(key);
  await createSession(user.id);
  redirect("/admin"); // must be outside try/catch: redirect() works by throwing
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
