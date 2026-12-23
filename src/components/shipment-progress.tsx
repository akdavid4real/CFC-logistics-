import { flowPosition, progressFlow, statusMeta } from "@/lib/domain/status";
import type { ShipmentMode, ShipmentStatus } from "@/lib/domain/types";

/** Horizontal (wraps on mobile) stepper along the happy path for this shipping mode. */
export function ShipmentProgress({ mode, status }: { mode: ShipmentMode; status: ShipmentStatus }) {
  const flow = progressFlow[mode];
  const current = flowPosition(mode, status);

  if (current === -1) {
    return (
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-inset ring-amber-200">
        {statusMeta[status].description}
      </p>
    );
  }

  return (
    <ol className="grid gap-3 sm:grid-cols-4 lg:grid-flow-col lg:auto-cols-fr" aria-label="Shipment progress">
      {flow.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} aria-current={active ? "step" : undefined} className="flex items-start gap-2.5 lg:flex-col lg:items-center lg:text-center">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                active
                  ? "bg-accent-600 text-white ring-4 ring-accent-500/20"
                  : done
                    ? "bg-brand-600 text-white"
                    : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className={`text-sm ${active ? "font-semibold text-brand-900 dark:text-white" : done ? "text-slate-700 dark:text-slate-300" : "text-slate-400 dark:text-slate-500"}`}>
              {statusMeta[s].label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
