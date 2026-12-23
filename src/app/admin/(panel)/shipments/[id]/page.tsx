import Link from "next/link";
import { notFound } from "next/navigation";
import { EventTimeline } from "@/components/event-timeline";
import { LiveCarrierCard } from "@/components/live-carrier-card";
import { ShipmentProgress } from "@/components/shipment-progress";
import { StatusBadge, buttonPrimary } from "@/components/ui";
import { requireStaff } from "@/lib/auth/dal";
import { loadTracking } from "@/lib/carriers/load-tracking";
import { getDb } from "@/lib/db";
import { siteUrl } from "@/lib/config/company";
import { customerUpdateMessage } from "@/lib/domain/customer-message";
import { toWhatsAppNumber } from "@/lib/domain/phone";
import { modeLabel } from "@/lib/domain/status";
import { EventForm } from "./event-form";
import { NotifyCustomer } from "./notify-customer";

export default async function ShipmentDetailPage({ params }: PageProps<"/admin/shipments/[id]">) {
  await requireStaff();
  const { id } = await params;
  const found = await getDb().getShipment(id);
  if (!found) notFound();
  const { shipment, events, live } = await loadTracking(found);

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
      <Link href="/admin/shipments" className="text-sm text-brand-600 hover:underline dark:text-brand-300">
        ← All shipments
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold text-brand-900 dark:text-white">{shipment.trackingNumber}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Customer link: <span className="font-mono">/track?id={shipment.trackingNumber}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={shipment.status} />
          <Link href={`/admin/shipments/${shipment.id}/edit`} className={buttonPrimary}>
            Edit details
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
        <ShipmentProgress mode={shipment.mode} status={shipment.status} />
      </div>

      <LiveCarrierCard live={live} />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 font-semibold text-brand-900 dark:text-white">Details</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-[140px_1fr]">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-5 font-semibold text-brand-900 dark:text-white">History</h2>
            <EventTimeline events={events} />
          </section>
        </div>
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 font-semibold text-brand-900 dark:text-white">Post a status update</h2>
            <EventForm shipmentId={shipment.id} current={shipment.status} />
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 font-semibold text-brand-900 dark:text-white">Send update on WhatsApp</h2>
            {/* The key swaps in a fresh message whenever a new update is posted. */}
            <NotifyCustomer
              key={events[0]?.id}
              message={customerUpdateMessage(shipment, events[0] ?? null, siteUrl)}
              editHref={`/admin/shipments/${shipment.id}/edit`}
              recipients={[
                {
                  role: "Receiver",
                  name: shipment.receiverName,
                  phone: shipment.receiverPhone,
                  whatsapp: toWhatsAppNumber(shipment.receiverPhone, shipment.destinationCountry),
                },
                {
                  role: "Sender",
                  name: shipment.senderName,
                  phone: shipment.senderPhone,
                  whatsapp: toWhatsAppNumber(shipment.senderPhone, "Nigeria"),
                },
              ]}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
