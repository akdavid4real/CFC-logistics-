import { progressFlow } from "./status";
import type { ShipmentStatus } from "./types";

/** Marks history entries written from carrier data rather than by a staff member. */
export const autoAuthor = (carrier: string) => `auto:${carrier}`;

// Sea is the longest route, so it ranks every normal status. Hold / exception rank -1.
const rank = (s: ShipmentStatus) => progressFlow.sea.indexOf(s);

/**
 * Decides whether a DHL/FedEx status should move our shipment. Rules:
 *  - "Delivered" is final.
 *  - Normal progress only moves forward, so an old scan never undoes a staff update.
 *  - Hold / exception applies only if the carrier's scan is newer than our last entry.
 *  - Only a carrier-set hold / exception is cleared by the carrier; one set by staff
 *    stays until staff clear it (or the parcel is delivered).
 */
export function nextStatusFromCarrier(input: {
  current: ShipmentStatus;
  lastEvent: { createdBy: string; createdAt: string } | null;
  carrierStatus: ShipmentStatus | null;
  carrierScanAt: string | null;
}): ShipmentStatus | null {
  const { current, lastEvent, carrierStatus: next, carrierScanAt } = input;
  if (!next || next === current || current === "delivered") return null;
  if (next === "delivered") return next;

  if (rank(next) === -1) {
    const scan = carrierScanAt ? Date.parse(carrierScanAt) : NaN;
    const ours = lastEvent ? Date.parse(lastEvent.createdAt) : 0;
    return scan > ours ? next : null;
  }
  if (rank(current) === -1) return lastEvent?.createdBy.startsWith("auto:") ? next : null;
  return rank(next) > rank(current) ? next : null;
}
