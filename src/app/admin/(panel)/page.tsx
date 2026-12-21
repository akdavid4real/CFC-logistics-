import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Plus,
  Search,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { requireStaff } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { modeLabel } from "@/lib/domain/status";

export default async function DashboardPage() {
  const staff = await requireStaff();
  const db = getDb();
  const [shipments, quotes] = await Promise.all([db.listShipments(), db.listQuotes()]);

  const delivered = shipments.filter((s) => s.status === "delivered").length;
  const attention = shipments.filter((s) => s.status === "on_hold" || s.status === "exception").length;
  const newQuotes = quotes.filter((q) => q.status === "new").length;
  const activeCount = shipments.length - delivered;

  const stats = [
    {
      label: "Active shipments",
      value: activeCount,
      href: "/admin/shipments",
      Icon: Truck,
      accent: "from-brand-500/20 to-brand-600/5 text-brand-600 dark:text-brand-300 ring-brand-500/20",
    },
    {
      label: "Needs attention",
      value: attention,
      href: "/admin/shipments?status=on_hold",
      Icon: AlertTriangle,
      accent: "from-amber-500/20 to-amber-600/5 text-amber-600 dark:text-amber-300 ring-amber-500/20",
    },
    {
      label: "Delivered",
      value: delivered,
      href: "/admin/shipments?status=delivered",
      Icon: CheckCircle2,
      accent: "from-emerald-500/20 to-emerald-600/5 text-emerald-600 dark:text-emerald-300 ring-emerald-500/20",
    },
    {
      label: "New quote requests",
      value: newQuotes,
      href: "/admin/quotes",
      Icon: FileText,
      accent: "from-accent-500/20 to-accent-600/5 text-accent-600 dark:text-rose-300 ring-accent-500/20",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header + Quick Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {staff.name.split(" ")[0]}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <form action="/admin/shipments" method="get" className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              type="search"
              placeholder="Search tracking # or name…"
              className="w-60 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </form>
          <Link
            href="/admin/shipments/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-700"
          >
            <Plus className="h-4 w-4" />
            <span>New shipment</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, href, Icon, accent }) => (
          <Link
            key={label}
            href={href}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-brand-500/50 dark:border-slate-800 dark:bg-slate-900/90"
          >
            <div className="flex items-center justify-between">
              <div className={`inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-br px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${accent}`}>
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 transition group-hover:text-brand-600 dark:text-slate-400 dark:group-hover:text-brand-300">
              <span>View details</span>
              <ArrowRight className="h-3 w-3" />
            </p>
          </Link>
        ))}
      </div>

      {/* Two-column activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">Recent shipments</h2>
            <Link href="/admin/shipments" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">
              <span>View all</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {shipments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">No shipments yet.</p>
              <Link
                href="/admin/shipments/new"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create your first shipment</span>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {shipments.slice(0, 6).map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <div>
                    <Link
                      href={`/admin/shipments/${s.id}`}
                      className="font-mono text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
                    >
                      {s.trackingNumber}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {s.receiverName} · {s.destinationCountry} · {modeLabel[s.mode]}
                    </p>
                  </div>
                  <StatusBadge status={s.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">Recent quotes</h2>
            <Link href="/admin/quotes" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">
              <span>View all</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {quotes.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No quote requests yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {quotes.slice(0, 5).map((q) => (
                <li key={q.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{q.name}</p>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {q.status}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {q.destinationCountry} · {q.mode}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
