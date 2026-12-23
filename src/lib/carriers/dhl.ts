import "server-only";
import type { ShipmentStatus } from "@/lib/domain/types";
import { CARRIER_TIMEOUT_MS, type CarrierClient, type CarrierTrackingResult } from "./types";

function mapDhlStatus(code?: string): ShipmentStatus | null {
  switch ((code ?? "").toLowerCase()) {
    case "pre-transit":
      return "processing";
    case "transit":
      return "in_transit";
    case "delivered":
      return "delivered";
    case "failure":
      return "exception";
    default:
      return null; // includes DHL's own "unknown"
  }
}

export class DhlClient implements CarrierClient {
  readonly name = "dhl" as const;

  constructor(private readonly apiKey: string) {}

  async track(carrierTrackingNumber: string): Promise<CarrierTrackingResult | null> {
    const url = `https://api-eu.dhl.com/track/shipments?trackingNumber=${encodeURIComponent(carrierTrackingNumber)}`;
    const res = await fetch(url, {
      headers: { "DHL-API-Key": this.apiKey, Accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(CARRIER_TIMEOUT_MS),
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      shipments?: Array<{
        status?: { statusCode?: string };
        estimatedTimeOfDelivery?: string;
        events?: Array<{
          timestamp?: string;
          location?: { address?: { addressLocality?: string; countryCode?: string } };
          description?: string;
          statusCode?: string;
        }>;
      }>;
    };

    const s = data.shipments?.[0];
    if (!s) return null;

    return {
      status: mapDhlStatus(s.status?.statusCode),
      estimatedDelivery: s.estimatedTimeOfDelivery ? s.estimatedTimeOfDelivery.slice(0, 10) : null,
      events: (s.events ?? []).map((e) => ({
        time: e.timestamp ?? new Date().toISOString(),
        location: [e.location?.address?.addressLocality, e.location?.address?.countryCode]
          .filter(Boolean)
          .join(", ") || "DHL Network",
        description: e.description ?? "Status update",
      })),
    };
  }
}
