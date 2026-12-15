"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";

const schema = z.object({ id: z.string().uuid(), status: z.enum(["new", "contacted", "closed"]) });

export async function setQuoteStatus(formData: FormData) {
  await requireStaff();
  const parsed = schema.safeParse({ id: formData.get("id"), status: formData.get("status") });
  if (!parsed.success) return;
  await getDb().setQuoteStatus(parsed.data.id, parsed.data.status);
  revalidatePath("/admin/quotes");
}
