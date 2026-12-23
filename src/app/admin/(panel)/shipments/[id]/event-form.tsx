"use client";

import { useActionState } from "react";
import { buttonPrimary, inputClass } from "@/components/ui";
import { allStatuses, statusMeta } from "@/lib/domain/status";
import type { ShipmentStatus } from "@/lib/domain/types";
import { addTrackingEvent, type EventFormState } from "../actions";

export function EventForm({ shipmentId, current }: { shipmentId: string; current: ShipmentStatus }) {
  const [state, action, pending] = useActionState<EventFormState, FormData>(addTrackingEvent, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="shipmentId" value={shipmentId} />
      <div>
        <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          New status
        </label>
        {/* The key keeps the box on the current status after posting; React would reset it to the first one. */}
        <select key={current} id="status" name="status" defaultValue={current} className={inputClass}>
          {allStatuses.map((s) => (
            <option key={s} value={s}>
              {statusMeta[s].label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Location
        </label>
        <input id="location" name="location" required placeholder="e.g. Lagos Port, Apapa" className={inputClass} />
      </div>
      <div>
        <label htmlFor="note" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Note (customer can see this)
        </label>
        <textarea id="note" name="note" rows={3} className={inputClass} />
      </div>
      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-300" role="alert">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p className="text-sm text-emerald-700 dark:text-emerald-300" role="status">
          Update saved.
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonPrimary}>
        {pending ? "Saving…" : "Post update"}
      </button>
    </form>
  );
}
