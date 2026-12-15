import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { readSession } from "./session";

export interface CurrentStaff {
  id: string;
  email: string;
  name: string;
  role: "admin" | "staff";
}

/**
 * Data Access Layer: the ONE place that answers "who is logged in?".
 * It re-checks the database every request, so a deleted staff member loses
 * access immediately instead of staying valid until their cookie expires.
 * React cache() => runs once per request even if called from many components.
 */
export const getStaff = cache(async (): Promise<CurrentStaff | null> => {
  const id = await readSession();
  if (!id) return null;
  const user = await getDb().findStaffById(id);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
});

/** Call at the top of every admin page AND every server action. */
export async function requireStaff(): Promise<CurrentStaff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}

export async function requireAdmin(): Promise<CurrentStaff> {
  const staff = await requireStaff();
  if (staff.role !== "admin") redirect("/admin");
  return staff;
}
