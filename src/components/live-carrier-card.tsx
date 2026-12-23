import { ExternalLink, Plane, Ship, Truck } from "lucide-react";
import type { LiveTrackingBundle } from "@/lib/carriers";

export function LiveCarrierCard({ live }: { live: LiveTrackingBundle }) {
  if (!live.carrierResult && !live.flight && !live.seaContainer) return null;

  return (
    <div className="space-y-4">
      {live.flight && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-brand-700 dark:text-brand-300">
              <Plane className="h-4 w-4" />
              <h3 className="text-sm font-semibold">{live.flight.status ? "Live flight tracking" : "Flight"}</h3>
            </div>
            <a
              href={live.flight.trackerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300"
            >
              <span>View on FlightAware</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Flight: </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">{live.flight.flightNumber}</span>
              {live.flight.airline && <span className="text-slate-500 dark:text-slate-400"> · {live.flight.airline}</span>}
            </div>
            {live.flight.status && (
              <div>
                <span className="text-slate-500 dark:text-slate-400">Status: </span>
                <span className="font-medium capitalize text-slate-900 dark:text-slate-100">{live.flight.status}</span>
              </div>
            )}
            {live.flight.departureAirport && (
              <div>
                <span className="text-slate-500 dark:text-slate-400">From: </span>
                <span className="text-slate-900 dark:text-slate-100">{live.flight.departureAirport}</span>
              </div>
            )}
            {live.flight.arrivalAirport && (
              <div>
                <span className="text-slate-500 dark:text-slate-400">To: </span>
                <span className="text-slate-900 dark:text-slate-100">{live.flight.arrivalAirport}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {live.seaContainer && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-brand-700 dark:text-brand-300">
              <Ship className="h-4 w-4" />
              <h3 className="text-sm font-semibold">{live.seaContainer.status ? "Live container tracking" : "Container"}</h3>
            </div>
            <a
              href={live.seaContainer.trackerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300"
            >
              <span>View on ShipsGo</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Reference: </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">{live.seaContainer.reference}</span>
            </div>
            {live.seaContainer.status && (
              <div>
                <span className="text-slate-500 dark:text-slate-400">Status: </span>
                <span className="font-medium text-slate-900 dark:text-slate-100">{live.seaContainer.status}</span>
              </div>
            )}
            {live.seaContainer.vesselName && (
              <div>
                <span className="text-slate-500 dark:text-slate-400">Vessel: </span>
                <span className="text-slate-900 dark:text-slate-100">
                  {live.seaContainer.vesselName}
                  {live.seaContainer.shippingLine ? ` (${live.seaContainer.shippingLine})` : ""}
                </span>
              </div>
            )}
            {live.seaContainer.eta && (
              <div>
                <span className="text-slate-500 dark:text-slate-400">ETA: </span>
                <span className="text-slate-900 dark:text-slate-100">{live.seaContainer.eta}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {live.carrierResult && live.carrierLabel && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-2 text-brand-700 dark:text-brand-300">
            <Truck className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Live {live.carrierLabel} Updates</h3>
          </div>
          {live.carrierResult.events.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No carrier scans returned yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {live.carrierResult.events.slice(0, 5).map((e, i) => (
                <li key={`${e.time}-${i}`} className="py-2">
                  <p className="font-medium text-slate-900 dark:text-slate-100">{e.description}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {e.location} · {e.time}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
