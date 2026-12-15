import Link from "next/link";
import { notFound } from "next/navigation";
import { EventTimeline } from "@/components/event-timeline";
import { ShipmentProgress } from "@/components/shipment-progress";
import { StatusBadge } from "@/components/ui";
import { requireStaff } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { modeLabel } from "@/lib/domain/status";
import { EventForm } from "./event-form";

export default async function ShipmentDetailPage({ params }: PageProps<"/admin/shipments/[id]">) {
  await requireStaff();
  const { id } = await params;
  const db = getDb();
  const shipment = await db.getShipment(id);
  if (!shipment) notFound();
  const events = await db.listEvents(id);

  const rows: [string, string][] = [
    ["Service", modeLabel[shipment.mode]],
    ["Carrier", shipment.carrier === "cfc" ? "CFC (internal)" : `${shipment.carrier.toUpperCase()} · ${shipment.carrierTrackingNumber}`],
    ["Sender", `${shipment.senderName} · ${shipment.senderPhone}`],
    ["Receiver", `${shipment.receiverName} · ${shipment.receiverPhone}`],
    ["Address", `${shipment.receiverAddress}, ${shipment.destinationCity}, ${shipment.destinationCountry}`],
    ["Contents", `${shipment.description} (${shipment.packages} pkg)`],
    ["Weight / volume", `${shipment.weightKg ?? "—"} kg / ${shipment.volumeCbm ?? "—"} CBM`],
    ["Vessel / flight", shipment.vesselOrFlight ?? "—"],
    ["Est. delivery", shipment.estimatedDelivery ?? "—"],
  ];

  return (
    <div className="space-y-6">
      <Link href="/admin/shipments" className="text-sm text-brand-600 hover:underline">
        ← All shipments
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold text-brand-900">{shipment.trackingNumber}</h1>
          <p className="text-sm text-slate-500">
            Customer link: <span className="font-mono">/track?id={shipment.trackingNumber}</span>
          </p>
        </div>
        <StatusBadge status={shipment.status} />
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <ShipmentProgress mode={shipment.mode} status={shipment.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-4 font-semibold text-brand-900">Details</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-[140px_1fr]">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-5 font-semibold text-brand-900">History</h2>
            <EventTimeline events={events} />
          </section>
        </div>
        <section className="h-fit rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 font-semibold text-brand-900">Post a status update</h2>
          <EventForm shipmentId={shipment.id} current={shipment.status} />
        </section>
      </div>
    </div>
  );
}
