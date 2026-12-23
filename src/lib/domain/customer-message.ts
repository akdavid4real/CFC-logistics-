import { statusMeta } from "./status";
import type { Shipment, TrackingEvent } from "./types";

/** WhatsApp text for the latest update. {name} is filled in per recipient. */
export function customerUpdateMessage(shipment: Shipment, latest: TrackingEvent | null, siteUrl: string): string {
  const status = statusMeta[shipment.status];
  const eta =
    shipment.estimatedDelivery && shipment.status !== "delivered"
      ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(shipment.estimatedDelivery))
      : null;

  const details = [
    status.description,
    latest?.location && `Location: ${latest.location}`,
    latest?.note && `Note: ${latest.note}`,
    eta && `Estimated delivery: ${eta}`,
  ].filter(Boolean);

  return [
    `Hello {name}, here is an update on your CFC Logistics shipment ${shipment.trackingNumber}.`,
    `*${status.label}*\n${details.join("\n")}`,
    `Track it here: ${siteUrl}/track?id=${shipment.trackingNumber}`,
  ].join("\n\n");
}
