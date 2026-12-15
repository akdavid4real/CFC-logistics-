import type { ShipmentStatus } from "@/lib/domain/types";

/** What any carrier integration must return, already mapped to OUR statuses. */
export interface CarrierTrackingResult {
  status: ShipmentStatus;
  events: { time: string; location: string; description: string; status: ShipmentStatus }[];
  estimatedDelivery: string | null;
}

export interface CarrierClient {
  name: "dhl" | "fedex";
  track(carrierTrackingNumber: string): Promise<CarrierTrackingResult | null>;
}

/**
 * Phase 2: implement DhlClient (DHL Shipment Tracking API) and FedexClient
 * (FedEx Track API, OAuth client-credentials). Each maps the carrier's status codes
 * to ShipmentStatus so the public page renders them exactly like CFC's own events.
 * Needs developer accounts + API keys first (see README roadmap).
 */
export function getCarrierClient(): CarrierClient | null {
  return null;
}
