import { formatDateTime } from "@/components/event-timeline";
import { requireStaff } from "@/lib/auth/dal";
import { telLink } from "@/lib/config/company";
import { getDb } from "@/lib/db";
import { setQuoteStatus } from "./actions";

const tone = { new: "bg-accent-600 text-white", contacted: "bg-amber-100 text-amber-900", closed: "bg-slate-100 text-slate-600" } as const;

export default async function QuotesPage() {
  await requireStaff();
  const quotes = await getDb().listQuotes();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-900">Quote requests</h1>
      {quotes.length === 0 && <p className="text-slate-500">No requests yet.</p>}
      <ul className="space-y-4">
        {quotes.map((q) => (
          <li key={q.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{q.name}</p>
                <p className="text-sm text-slate-600">
                  <a href={telLink(q.phone)} className="text-brand-600 hover:underline">
                    {q.phone}
                  </a>
                  {q.email && <> · {q.email}</>}
                </p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone[q.status]}`}>{q.status}</span>
            </div>
            <p className="mt-3 text-sm">
              <b>{q.destinationCountry}</b> · {q.mode.replace("_", " ")}
              {q.estimatedWeightKg ? ` · ~${q.estimatedWeightKg} kg` : ""}
            </p>
            <p className="mt-1 text-slate-700">{q.itemDescription}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">{formatDateTime(q.createdAt)}</p>
              <form action={setQuoteStatus} className="flex gap-2">
                <input type="hidden" name="id" value={q.id} />
                {(["new", "contacted", "closed"] as const)
                  .filter((s) => s !== q.status)
                  .map((s) => (
                    <button key={s} name="status" value={s} className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50">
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
