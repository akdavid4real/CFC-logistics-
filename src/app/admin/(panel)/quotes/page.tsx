import { formatDateTime } from "@/components/event-timeline";
import { requireStaff } from "@/lib/auth/dal";
import { telLink } from "@/lib/config/company";
import { getDb } from "@/lib/db";
import { setQuoteStatus } from "./actions";

const tone = {
  new: "bg-accent-600 text-white",
  contacted: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  closed: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
} as const;

export default async function QuotesPage() {
  await requireStaff();
  const quotes = await getDb().listQuotes();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-900 dark:text-white">Quote requests</h1>
      {quotes.length === 0 && <p className="text-slate-500 dark:text-slate-400">No requests yet.</p>}
      <ul className="space-y-4">
        {quotes.map((q) => (
          <li key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{q.name}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <a href={telLink(q.phone)} className="text-brand-600 hover:underline dark:text-brand-300">
                    {q.phone}
                  </a>
                  {q.email && <> · {q.email}</>}
                </p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone[q.status]}`}>{q.status}</span>
            </div>
            <p className="mt-3 text-sm text-slate-800 dark:text-slate-200">
              <b>{q.destinationCountry}</b> · {q.mode.replace("_", " ")}
              {q.estimatedWeightKg ? ` · ~${q.estimatedWeightKg} kg` : ""}
            </p>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{q.itemDescription}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">{formatDateTime(q.createdAt)}</p>
              <form action={setQuoteStatus} className="flex gap-2">
                <input type="hidden" name="id" value={q.id} />
                {(["new", "contacted", "closed"] as const)
                  .filter((s) => s !== q.status)
                  .map((s) => (
                    <button key={s} name="status" value={s} className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                      Mark {s}
                    </button>
                  ))}
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
