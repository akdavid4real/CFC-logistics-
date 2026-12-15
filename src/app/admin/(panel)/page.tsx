import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { requireStaff } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { modeLabel } from "@/lib/domain/status";

export default async function DashboardPage() {
  await requireStaff();
  const db = getDb();
  const [shipments, quotes] = await Promise.all([db.listShipments(), db.listQuotes()]);

  const delivered = shipments.filter((s) => s.status === "delivered").length;
  const attention = shipments.filter((s) => s.status === "on_hold" || s.status === "exception").length;
  const newQuotes = quotes.filter((q) => q.status === "new").length;

  const stats = [
    { label: "Active shipments", value: shipments.length - delivered, href: "/admin/shipments" },
    { label: "Needs attention", value: attention, href: "/admin/shipments?status=on_hold" },
    { label: "Delivered", value: delivered, href: "/admin/shipments?status=delivered" },
    { label: "New quote requests", value: newQuotes, href: "/admin/quotes" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-900">Dashboard</h1>
        <Link href="/admin/shipments/new" className="rounded-lg bg-accent-600 px-4 py-2 font-semibold text-white hover:bg-accent-700">
          + New shipment
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 hover:ring-brand-500">
            <p className="text-3xl font-bold text-brand-900">{s.value}</p>
            <p className="text-sm text-slate-600">{s.label}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 font-semibold text-brand-900">Recent shipments</h2>
        {shipments.length === 0 ? (
          <p className="text-slate-500">No shipments yet. Create the first one.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shipments.slice(0, 6).map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <Link href={`/admin/shipments/${s.id}`} className="font-mono font-semibold text-brand-600 hover:underline">
                    {s.trackingNumber}
                  </Link>
                  <p className="text-sm text-slate-600">
                    {s.receiverName} · {s.destinationCountry} · {modeLabel[s.mode]}
                  </p>
                </div>
                <StatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
