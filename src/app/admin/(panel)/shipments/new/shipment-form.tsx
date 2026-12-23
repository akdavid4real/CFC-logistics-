"use client";

import { useActionState } from "react";
import { Field, buttonAccent, inputClass } from "@/components/ui";
import { destinations } from "@/lib/config/company";
import { createShipment, type ShipmentFormState } from "../actions";

export function ShipmentForm({
  save = createShipment,
  initial,
  submitLabel = "Create shipment",
}: {
  save?: (state: ShipmentFormState, formData: FormData) => Promise<ShipmentFormState>;
  initial?: Record<string, string>;
  submitLabel?: string;
}) {
  const [state, action, pending] = useActionState<ShipmentFormState, FormData>(save, { values: initial });
  const e = state.errors ?? {};
  const v = state.values ?? {};
  const text = (name: string, label: string, opts: { type?: string; hint?: string } = {}) => (
    <Field label={label} name={name} error={e[name]} hint={opts.hint}>
      <input id={name} name={name} type={opts.type ?? "text"} defaultValue={v[name]} className={inputClass} />
    </Field>
  );

  return (
    <form action={action} className="space-y-8">
      <fieldset className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90 sm:grid-cols-3">
        <legend className="sr-only">Service</legend>
        <Field label="Service" name="mode" error={e.mode}>
          {/* React resets the form after an action but ignores a new defaultValue on <select>; the key applies it. */}
          <select key={v.mode} id="mode" name="mode" defaultValue={v.mode ?? "sea"} className={inputClass}>
            <option value="sea">Sea freight</option>
            <option value="air">Air freight</option>
            <option value="express">Express</option>
          </select>
        </Field>
        <Field label="Carrier" name="carrier" error={e.carrier} hint="CFC = we update status ourselves">
          <select key={v.carrier} id="carrier" name="carrier" defaultValue={v.carrier ?? "cfc"} className={inputClass}>
            <option value="cfc">CFC (internal)</option>
            <option value="dhl">DHL</option>
            <option value="fedex">FedEx</option>
          </select>
        </Field>
        {text("carrierTrackingNumber", "DHL / FedEx waybill", { hint: "Only if carrier is DHL or FedEx" })}
      </fieldset>

      <fieldset className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90 sm:grid-cols-2">
        <legend className="mb-2 font-semibold text-brand-900 dark:text-white">Sender (Nigeria)</legend>
        {text("senderName", "Name")}
        {text("senderPhone", "Phone", { type: "tel" })}
      </fieldset>

      <fieldset className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90 sm:grid-cols-2">
        <legend className="mb-2 font-semibold text-brand-900 dark:text-white">Receiver (destination)</legend>
        {text("receiverName", "Name")}
        {text("receiverPhone", "Phone", { type: "tel" })}
        <div className="sm:col-span-2">{text("receiverAddress", "Full delivery address", { hint: "Private. Never shown on the public tracking page." })}</div>
        <Field label="Country" name="destinationCountry" error={e.destinationCountry}>
          <input id="destinationCountry" name="destinationCountry" list="countries" defaultValue={v.destinationCountry} className={inputClass} />
          <datalist id="countries">
            {destinations.map((d) => (
              <option key={d.name} value={d.name} />
            ))}
          </datalist>
        </Field>
        {text("destinationCity", "City")}
      </fieldset>

      <fieldset className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90 sm:grid-cols-2">
        <legend className="mb-2 font-semibold text-brand-900 dark:text-white">Cargo</legend>
        <div className="sm:col-span-2">{text("description", "Contents")}</div>
        <Field label="Number of packages" name="packages" error={e.packages}>
          <input id="packages" name="packages" type="number" min={1} defaultValue={v.packages ?? "1"} className={inputClass} />
        </Field>
        {text("weightKg", "Weight (kg)")}
        {text("volumeCbm", "Volume (CBM)", { hint: "Mostly for sea freight" })}
        {text("vesselOrFlight", "Vessel / flight / container ref")}
        {text("estimatedDelivery", "Estimated delivery", { type: "date" })}
      </fieldset>

      {e.form && (
        <p className="text-sm text-red-600" role="alert">
          {e.form}
        </p>
      )}

      <button type="submit" disabled={pending} className={buttonAccent}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
