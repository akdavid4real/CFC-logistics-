"use client";

import { useActionState } from "react";
import { Field, buttonAccent, inputClass } from "@/components/ui";
import { destinationNames } from "@/lib/config/company";
import { submitQuote, type QuoteFormState } from "./actions";

const initial: QuoteFormState = { ok: false };

export function QuoteForm() {
  const [state, action, pending] = useActionState(submitQuote, initial);
  const e = state.errors ?? {};
  const v = state.values ?? {};

  if (state.ok) {
    return (
      <div className="rounded-2xl bg-emerald-50 p-8 text-emerald-900 ring-1 ring-inset ring-emerald-200" role="status">
        <h2 className="text-xl font-bold">Thank you! We&apos;ve received your request.</h2>
        <p className="mt-2">A member of the CFC team will contact you shortly with your quote.</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      {e.form && (
        <p className="rounded-lg bg-red-50 p-3 text-red-700 ring-1 ring-inset ring-red-200" role="alert">
          {e.form}
        </p>
      )}

      {/* Honeypot: hidden from people and screen readers */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" error={e.name}>
          <input id="name" name="name" defaultValue={v.name} required autoComplete="name" className={inputClass} />
        </Field>
        <Field label="Phone / WhatsApp" name="phone" error={e.phone}>
          <input id="phone" name="phone" type="tel" defaultValue={v.phone} required autoComplete="tel" className={inputClass} />
        </Field>
      </div>

      <Field label="Email (optional)" name="email" error={e.email}>
        <input id="email" name="email" type="email" defaultValue={v.email} autoComplete="email" className={inputClass} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Destination country" name="destinationCountry" error={e.destinationCountry}>
          <select id="destinationCountry" name="destinationCountry" defaultValue={v.destinationCountry ?? ""} required className={inputClass}>
            <option value="" disabled>
              Select country…
            </option>
            {destinationNames.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Preferred service" name="mode" error={e.mode}>
          <select id="mode" name="mode" defaultValue={v.mode ?? "not_sure"} className={inputClass}>
            <option value="not_sure">Not sure, advise me</option>
            <option value="sea">Sea freight</option>
            <option value="air">Air freight</option>
            <option value="express">Express (DHL / FedEx)</option>
          </select>
        </Field>
      </div>

      <Field label="What are you sending?" name="itemDescription" error={e.itemDescription} hint="Items, number of boxes, anything special.">
        <textarea id="itemDescription" name="itemDescription" rows={4} defaultValue={v.itemDescription} required className={inputClass} />
      </Field>

      <Field label="Estimated weight in kg (optional)" name="estimatedWeightKg" error={e.estimatedWeightKg}>
        <input id="estimatedWeightKg" name="estimatedWeightKg" inputMode="decimal" defaultValue={v.estimatedWeightKg} className={inputClass} />
      </Field>

      <button type="submit" disabled={pending} className={`${buttonAccent} w-full sm:w-auto`}>
        {pending ? "Sending…" : "Request quote"}
      </button>
    </form>
  );
}
