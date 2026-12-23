"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { allStatuses } from "@/lib/domain/status";

// Optional numeric field: "" -> null, otherwise must be a positive number.
const optionalNumber = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : Number(v)))
  .refine((v) => v === null || (Number.isFinite(v) && v > 0), "Enter a positive number");

const optionalText = z
  .string()
  .trim()
  .max(200)
  .transform((v) => v || null);

const shipmentSchema = z
  .object({
    mode: z.enum(["sea", "air", "express"]),
    carrier: z.enum(["cfc", "dhl", "fedex"]),
    carrierTrackingNumber: optionalText,
    senderName: z.string().trim().min(2, "Required").max(100),
    senderPhone: z.string().trim().min(7, "Required").max(25),
    receiverName: z.string().trim().min(2, "Required").max(100),
    receiverPhone: z.string().trim().min(7, "Required").max(25),
    receiverAddress: z.string().trim().min(5, "Required").max(300),
    destinationCountry: z.string().trim().min(2, "Required").max(80),
    destinationCity: z.string().trim().min(2, "Required").max(80),
    description: z.string().trim().min(3, "Required").max(500),
    packages: z.coerce.number().int().min(1, "At least 1").max(10000),
    weightKg: optionalNumber,
    volumeCbm: optionalNumber,
    vesselOrFlight: optionalText,
    estimatedDelivery: z
      .string()
      .trim()
      .transform((v) => v || null)
      .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date"),
  })
  .refine((d) => d.carrier === "cfc" || !!d.carrierTrackingNumber, {
    path: ["carrierTrackingNumber"],
    message: "Enter the DHL/FedEx waybill number",
  });

export interface ShipmentFormState {
  errors?: Record<string, string>;
  values?: Record<string, string>;
}

function formValues(formData: FormData) {
  return Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
}

function parseShipment(formData: FormData) {
  const values = formValues(formData);
  const parsed = shipmentSchema.safeParse(values);
  if (parsed.success) return { data: parsed.data };

  const errors: Record<string, string> = {};
  for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
  return { errors, values };
}

export async function createShipment(_p: ShipmentFormState, formData: FormData): Promise<ShipmentFormState> {
  const staff = await requireStaff(); // server actions are public endpoints: always re-check
  const { data, errors, values } = parseShipment(formData);
  if (!data) return { errors, values };

  const shipment = await getDb().createShipment(data, staff.email);
  revalidatePath("/admin/shipments");
  redirect(`/admin/shipments/${shipment.id}`);
}

export async function updateShipment(
  shipmentId: string,
  _p: ShipmentFormState,
  formData: FormData,
): Promise<ShipmentFormState> {
  await requireStaff();
  const { data, errors, values } = parseShipment(formData);
  if (!data) return { errors, values };

  const id = z.string().uuid().safeParse(shipmentId);
  const saved = id.success ? await getDb().updateShipment(id.data, data) : null;
  if (!saved) return { errors: { form: "This shipment no longer exists." }, values: formValues(formData) };

  revalidatePath("/admin/shipments");
  revalidatePath(`/admin/shipments/${saved.id}`);
  redirect(`/admin/shipments/${saved.id}`);
}

const eventSchema = z.object({
  shipmentId: z.string().uuid(),
  status: z.enum(allStatuses as [string, ...string[]]),
  location: z.string().trim().min(2, "Where is the shipment now?").max(150),
  note: z.string().trim().max(500),
});

export interface EventFormState {
  error?: string;
  saved?: boolean;
}

export async function addTrackingEvent(_p: EventFormState, formData: FormData): Promise<EventFormState> {
  const staff = await requireStaff();
  const parsed = eventSchema.safeParse({
    shipmentId: formData.get("shipmentId"),
    status: formData.get("status"),
    location: formData.get("location"),
    note: formData.get("note") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const db = getDb();
  if (!(await db.getShipment(parsed.data.shipmentId))) return { error: "Shipment not found." };

  await db.addEvent({
    shipmentId: parsed.data.shipmentId,
    status: parsed.data.status as (typeof allStatuses)[number],
    location: parsed.data.location,
    note: parsed.data.note,
    createdBy: staff.email,
  });
  revalidatePath(`/admin/shipments/${parsed.data.shipmentId}`);
  return { saved: true };
}
