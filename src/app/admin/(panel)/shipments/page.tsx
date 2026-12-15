import Link from "next/link";
import { StatusBadge, buttonPrimary, inputClass } from "@/components/ui";
import { requireStaff } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { allStatuses, modeLabel, statusMeta } from "@/lib/domain/status";
import type { ShipmentStatus } from "@/lib/domain/types";

export default async function ShipmentsPage({ searchParams }: PageProps<"/admin/shipments">) {
  await requireStaff();
  const sp = await searchParams;
  const search = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const statusParam = typeof sp.status === "string" ? sp.status : "";
  const status = allStatuses.includes(statusParam as ShipmentStatus) ? (statusParam as ShipmentStatus) : undefined;

  const shipments = await getDb().listShipments({ search, status });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-900">Shipments</h1>
        <Link href="/admin/shipments/new" className="rounded-lg bg-accent-600 px-4 py-2 font-semibold text-white hover:bg-accent-700">
          + New shipment
        </Link>
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <input name="q" defaultValue={search} placeholder="Search tracking no., name, country…" className={`${inputClass} max-w-sm`} />
        <select name="status" defaultValue={status ?? ""} className={`${inputClass} max-w-xs`}>
          <option value="">All statuses</option>
          {allStatuses.map((s) => (
            <option key={s} value={s}>
              {statusMeta[s].label}
            </option>
          ))}
        </select>
        <button className={buttonPrimary}>Filter</button>
      </form>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Tracking no.</th>
              <th className="px-4 py-3 font-semibold">Receiver</th>
              <th className="px-4 py-3 font-semibold">Destination</th>
              <th className="px-4 py-3 font-semibold">Service</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shipments.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/shipments/${s.id}`} className="font-mono font-semibold text-brand-600 hover:underline">
                    {s.trackingNumber}
                  </Link>
                </td>
                <td className="px-4 py-3">{s.receiverName}</td>
                <td className="px-4 py-3">{s.destinationCountry}</td>
                <td className="px-4 py-3">{modeLabel[s.mode]}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={s.status} />
                </td>
              </tr>
            ))}
            {shipments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No shipments match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
