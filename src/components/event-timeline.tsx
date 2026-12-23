import { statusMeta } from "@/lib/domain/status";
import type { ShipmentStatus } from "@/lib/domain/types";

export interface TimelineEvent {
  id: string;
  status: ShipmentStatus;
  location: string;
  note: string;
  createdAt: string;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

export function EventTimeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) return <p className="text-slate-500">No updates yet.</p>;
  return (
    <ol className="relative space-y-6 border-l-2 border-brand-100 dark:border-slate-700 pl-6">
      {events.map((e, i) => (
        <li key={e.id} className="relative">
          <span
            className={`absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full ring-4 ring-white dark:ring-slate-900 ${i === 0 ? "bg-accent-600" : "bg-brand-500"}`}
          />
          <p className="font-semibold text-brand-900 dark:text-white">{statusMeta[e.status].label}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{e.location}</p>
          {e.note && <p className="mt-1 text-slate-700 dark:text-slate-200">{e.note}</p>}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDateTime(e.createdAt)} (Lagos time)</p>
        </li>
      ))}
    </ol>
  );
}
