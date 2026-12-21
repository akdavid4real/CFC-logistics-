import "server-only";
import type { Carrier, ShipmentMode } from "@/lib/domain/types";
import { trackFlight, type FlightLiveInfo } from "./aviationstack";
import { DhlClient } from "./dhl";
import { FedexClient } from "./fedex";
import { trackSeaContainer, type SeaContainerLiveInfo } from "./shipsgo";
import type { CarrierClient, CarrierTrackingResult } from "./types";

export type { CarrierClient, CarrierTrackingResult } from "./types";
export type { FlightLiveInfo } from "./aviationstack";
export type { SeaContainerLiveInfo } from "./shipsgo";

export function getCarrierClient(carrier: Carrier): CarrierClient | null {
  if (carrier === "dhl" && process.env.DHL_API_KEY) {
    return new DhlClient(process.env.DHL_API_KEY);
  }
  if (carrier === "fedex" && process.env.FEDEX_CLIENT_ID && process.env.FEDEX_CLIENT_SECRET) {
    return new FedexClient(process.env.FEDEX_CLIENT_ID, process.env.FEDEX_CLIENT_SECRET);
  }
  return null;
}

export interface LiveTrackingBundle {
  carrierResult: CarrierTrackingResult | null;
  carrierLabel: string | null;
  flight: FlightLiveInfo | null;
  seaContainer: SeaContainerLiveInfo | null;
}

export async function getLiveTrackingForShipment(input: {
  mode: ShipmentMode;
  carrier: Carrier;
  carrierTrackingNumber: string | null;
  vesselOrFlight: string | null;
}): Promise<LiveTrackingBundle> {
  const bundle: LiveTrackingBundle = {
    carrierResult: null,
    carrierLabel: null,
    flight: null,
    seaContainer: null,
  };

  if (input.carrier !== "cfc" && input.carrierTrackingNumber) {
    const client = getCarrierClient(input.carrier);
    if (client) {
      try {
        bundle.carrierResult = await client.track(input.carrierTrackingNumber);
        bundle.carrierLabel = input.carrier.toUpperCase();
      } catch {
        bundle.carrierResult = null;
      }
    }
  }

  if (input.vesselOrFlight) {
    if (input.mode === "air") {
      bundle.flight = await trackFlight(input.vesselOrFlight);
    } else if (input.mode === "sea") {
      bundle.seaContainer = await trackSeaContainer(input.vesselOrFlight);
    }
  }

  return bundle;
}
