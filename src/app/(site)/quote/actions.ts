"use server";

import { z } from "zod";
import { destinationNames } from "@/lib/config/company";
import { getDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a phone number we can reach you on")
    .max(20)
    .regex(/^[+\d][\d\s()-]*$/, "Phone number can only contain digits, spaces and +"),
  email: z.union([z.literal(""), z.string().trim().email("That email doesn't look right").max(200)]),
  destinationCountry: z.string().refine((v) => destinationNames.includes(v), "Choose a destination"),
  mode: z.enum(["sea", "air", "express", "not_sure"]),
  itemDescription: z.string().trim().min(5, "Tell us briefly what you are sending").max(1000),
  estimatedWeightKg: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .refine((v) => v === null || (Number.isFinite(v) && v > 0 && v < 100000), "Enter a valid weight"),
});

export interface QuoteFormState {
  ok: boolean;
  errors?: Partial<Record<keyof z.infer<typeof schema> | "form", string>>;
  values?: Record<string, string>;
}

export async function submitQuote(_prev: QuoteFormState, formData: FormData): Promise<QuoteFormState> {
  const values = Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === "string"),
  ) as Record<string, string>;

  // Honeypot: real people never see/fill this field; bots do. Pretend success so they learn nothing.
  if (values.website) return { ok: true };

  const rl = rateLimit(`quote:${await getClientIp()}`, 5, 60 * 60_000);
  if (!rl.ok) {
    return { ok: false, values, errors: { form: "Too many requests. Please try again later or call us." } };
  }

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const errors: NonNullable<QuoteFormState["errors"]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof typeof errors;
      errors[key] ??= issue.message;
    }
    return { ok: false, values, errors };
  }

  const d = parsed.data;
  await getDb().createQuote({
    name: d.name,
    phone: d.phone,
    email: d.email || null,
    destinationCountry: d.destinationCountry,
    mode: d.mode,
    itemDescription: d.itemDescription,
    estimatedWeightKg: d.estimatedWeightKg,
  });

  return { ok: true };
}
