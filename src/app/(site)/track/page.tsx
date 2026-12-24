import type { Metadata } from "next";
import Image from "next/image";
import { EventTimeline } from "@/components/event-timeline";
import { LiveCarrierCard } from "@/components/live-carrier-card";
import { ShipmentProgress } from "@/components/shipment-progress";
import { TrackForm } from "@/components/track-form";
import { TrackingAutoRefresh } from "@/components/tracking-auto-refresh";
import { Container, StatusBadge } from "@/components/ui";
import type { LiveTrackingBundle } from "@/lib/carriers";
import { loadTracking } from "@/lib/carriers/load-tracking";
import { company, telLink } from "@/lib/config/company";
import { getDb } from "@/lib/db";
import { modeLabel, statusMeta } from "@/lib/domain/status";
import { toPublicShipment } from "@/lib/domain/public-view";
import { normalizeTrackingNumber } from "@/lib/domain/tracking-number";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

export const metadata: Metadata = {
  title: "Track your CFC shipment",
  description:
    "Enter your CFC Logistics tracking number to see where your cargo is, from our Lagos warehouse to delivery.",
  alternates: { canonical: "/track" },
  robots: { index: false }, // result pages carry personal-ish data; keep them out of Google
};

export default async function TrackPage({ searchParams }: PageProps<"/track">) {
  const raw = (await searchParams).id;
  const input = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, 40) ?? "";

  let result: ReturnType<typeof toPublicShipment> | null = null;
  let live: LiveTrackingBundle | null = null;
  let watch: { shipmentId: string; updatedAt: string } | null = null;
  let notFound = false;
  let limited = false;

  if (input.trim()) {
    // Stops scripts from sweeping tracking numbers.
    const rl = rateLimit(`track:${await getClientIp()}`, 30, 60_000);
    if (!rl.ok) {
      limited = true;
    } else {
      const db = getDb();
      const shipment = await db.getShipmentByTrackingNumber(normalizeTrackingNumber(input));
      if (shipment) {
        const tracking = await loadTracking(shipment);
        result = toPublicShipment(tracking.shipment, tracking.events);
        live = tracking.live;
        // Nothing more changes once it is delivered.
        if (tracking.shipment.status !== "delivered") {
          watch = { shipmentId: tracking.shipment.id, updatedAt: tracking.shipment.updatedAt };
        }
      } else {
        notFound = true;
      }
    }
  }

  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-950 py-16 text-white lg:py-24">
        <Image src="/images/coast.jpg" alt="" fill preload sizes="100vw" className="-z-20 object-cover object-[50%_60%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-brand-950/90 to-brand-950/30" />
        <Container className="max-w-3xl">
          <h1 className="display text-[clamp(2.25rem,7vw,4.5rem)]">
            <span className="rise">
              <span>Where is my cargo?</span>
            </span>
          </h1>
          <TrackForm id="id" defaultValue={input} className="mt-8" />
        </Container>
      </section>
      <Container className="min-h-[30vh] max-w-3xl pb-20 pt-4">
        {!input.trim() && (
          <p className="mt-8 text-lg text-slate-700">
            Your tracking number starts with CFC and is given to you when we receive your goods. Can&apos;t find it? Call{" "}
            <a className="font-semibold text-brand-600 underline underline-offset-4" href={telLink(company.phones[0])}>
              {company.phones[0]}
            </a>
            .
          </p>
        )}

      {limited && (
        <p className="mt-8 rounded-lg bg-amber-50 p-4 text-amber-900 ring-1 ring-inset ring-amber-200" role="alert">
          Too many lookups. Please wait a minute and try again.
        </p>
      )}

      {notFound && (
        <div className="mt-8 rounded-lg bg-red-50 p-4 text-red-800 ring-1 ring-inset ring-red-200" role="alert">
          <p className="font-semibold">We couldn&apos;t find &ldquo;{input}&rdquo;.</p>
          <p className="mt-1 text-sm">
            Check the number and try again. Still stuck? Call{" "}
            <a className="underline" href={telLink(company.phones[0])}>
              {company.phones[0]}
            </a>
            .
          </p>
        </div>
      )}

      {result && (
        <article className="fade-up mt-10 space-y-8">
          <div className="border border-brand-100 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Tracking number</p>
                <p className="font-mono text-2xl font-bold text-brand-900">{result.trackingNumber}</p>
              </div>
              <StatusBadge status={result.status} />
            </div>
            <p className="mt-3 text-slate-700">{statusMeta[result.status].description}</p>

            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <Info label="Service" value={modeLabel[result.mode]} />
              <Info label="Destination" value={result.destination} />
              <Info label="Receiver" value={result.receiverName} />
              <Info label="Packages" value={String(result.packages)} />
              <Info label="Contents" value={result.description} />
              {result.vesselOrFlight && <Info label="Vessel / flight" value={result.vesselOrFlight} />}
              {result.estimatedDelivery && (
                <Info
                  label="Estimated delivery"
                  value={new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(
                    new Date(result.estimatedDelivery),
                  )}
                />
              )}
              {result.carrier !== "cfc" && result.carrierTrackingNumber && (
                <Info label={`${result.carrier.toUpperCase()} waybill`} value={result.carrierTrackingNumber} />
              )}
            </dl>
          </div>

          {watch && (
            <TrackingAutoRefresh key={watch.shipmentId} {...watch} statusLabel={statusMeta[result.status].label} />
          )}

          <div className="border border-brand-100 bg-white p-6">
            <ShipmentProgress mode={result.mode} status={result.status} />
          </div>

          {live && <LiveCarrierCard live={live} />}

          <div className="border border-brand-100 bg-white p-6">
            <h2 className="mb-5 text-lg font-semibold text-brand-900">Shipment history</h2>
            <EventTimeline events={result.events} />
          </div>
        </article>
      )}
      </Container>
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  );
}
