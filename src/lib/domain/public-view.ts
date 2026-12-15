import type { Shipment, TrackingEvent } from "./types";

/**
 * The ONLY shape the public tracking page is allowed to see.
 * Phone numbers, street address and the sender's identity are deliberately absent:
 * anyone with a tracking number can open this page, so it must be safe to share.
 */
export interface PublicShipment {
  trackingNumber: string;
  mode: Shipment["mode"];
  carrier: Shipment["carrier"];
  carrierTrackingNumber: string | null;
  status: Shipment["status"];
  receiverName: string; // masked
  destination: string; // "City, Country"
  description: string;
  packages: number;
  vesselOrFlight: string | null;
  estimatedDelivery: string | null;
  events: { id: string; status: TrackingEvent["status"]; location: string; note: string; createdAt: string }[];
}

/** "Adaeze Okonkwo" -> "Adaeze O." */
export function maskName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function toPublicShipment(s: Shipment, events: TrackingEvent[]): PublicShipment {
  return {
    trackingNumber: s.trackingNumber,
    mode: s.mode,
    carrier: s.carrier,
    carrierTrackingNumber: s.carrierTrackingNumber,
    status: s.status,
    receiverName: maskName(s.receiverName),
    destination: `${s.destinationCity}, ${s.destinationCountry}`,
    description: s.description,
    packages: s.packages,
    vesselOrFlight: s.vesselOrFlight,
    estimatedDelivery: s.estimatedDelivery,
    events: events.map((e) => ({
      id: e.id,
      status: e.status,
      location: e.location,
      note: e.note,
      createdAt: e.createdAt,
    })),
  };
}
