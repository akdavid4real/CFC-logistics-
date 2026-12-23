import "server-only";
import { getDb } from "@/lib/db";
import { autoAuthor, nextStatusFromCarrier } from "@/lib/domain/carrier-sync";
import type { Shipment, TrackingEvent } from "@/lib/domain/types";
import { getLiveTrackingForShipment, type LiveTrackingBundle } from ".";

export interface LoadedTracking {
  shipment: Shipment;
  events: TrackingEvent[];
  live: LiveTrackingBundle;
}

/**
 * Everything a tracking view needs. If DHL/FedEx is ahead of us, our own status and
 * history catch up first, so the page never contradicts the carrier.
 */
export async function loadTracking(shipment: Shipment): Promise<LoadedTracking> {
  const db = getDb();
  const [events, live] = await Promise.all([db.listEvents(shipment.id), getLiveTrackingForShipment(shipment)]);
  const result = live.carrierResult;
  if (!result) return { shipment, events, live };

  const latest = result.events.reduce<(typeof result.events)[number] | null>(
    (a, b) => (!a || Date.parse(b.time) > Date.parse(a.time) ? b : a),
    null,
  );
  const status = nextStatusFromCarrier({
    current: shipment.status,
    lastEvent: events[0] ?? null,
    carrierStatus: result.status,
    carrierScanAt: latest?.time ?? null,
  });
  if (!status) return { shipment, events, live };

  try {
    // Null means someone else moved it first; either way, show what is saved now.
    await db.addEventIfStatus(
      {
        shipmentId: shipment.id,
        status,
        location: latest?.location ?? `${live.carrierLabel} network`,
        note: latest ? `${live.carrierLabel}: ${latest.description}` : "",
        createdBy: autoAuthor(shipment.carrier),
      },
      shipment.status,
    );
    const [fresh, freshEvents] = await Promise.all([db.getShipment(shipment.id), db.listEvents(shipment.id)]);
    return { shipment: fresh ?? shipment, events: freshEvents, live };
  } catch (err) {
    // A failed catch-up must not take the tracking page down.
    console.error("Carrier sync failed:", err instanceof Error ? err.message : "unknown error");
    return { shipment, events, live };
  }
}
