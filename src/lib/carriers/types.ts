import type { ShipmentStatus } from "@/lib/domain/types";

/** What any carrier integration must return, already mapped to OUR statuses. */
export interface CarrierTrackingResult {
  /** null when the carrier sends a code we do not recognise: we never guess. */
  status: ShipmentStatus | null;
  events: { time: string; location: string; description: string }[];
  estimatedDelivery: string | null;
}

/** A slow carrier must not hold up the tracking page. */
export const CARRIER_TIMEOUT_MS = 6000;

export interface CarrierClient {
  name: "dhl" | "fedex";
  track(carrierTrackingNumber: string): Promise<CarrierTrackingResult | null>;
}
