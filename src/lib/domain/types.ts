export type ShipmentMode = "sea" | "air" | "express";

export type ShipmentStatus =
  | "received"
  | "processing"
  | "departed_nigeria"
  | "in_transit"
  | "arrived_destination"
  | "customs"
  | "out_for_delivery"
  | "delivered"
  | "on_hold"
  | "exception";

export type Carrier = "cfc" | "dhl" | "fedex";

export interface Shipment {
  id: string;
  /** Public tracking number customers type in, e.g. CFC-7K3M9QXD */
  trackingNumber: string;
  mode: ShipmentMode;
  /** "cfc" = tracked internally by staff. dhl/fedex = express hand-off (live sync added later). */
  carrier: Carrier;
  /** The DHL / FedEx waybill when carrier is not "cfc". */
  carrierTrackingNumber: string | null;
  status: ShipmentStatus;

  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  /** Private: never sent to the public tracking page. */
  receiverAddress: string;
  destinationCountry: string;
  destinationCity: string;

  description: string;
  packages: number;
  weightKg: number | null;
  /** Sea cargo is usually quoted by volume. */
  volumeCbm: number | null;
  /** Free-text, e.g. vessel / flight / container reference. */
  vesselOrFlight: string | null;
  estimatedDelivery: string | null; // ISO date (yyyy-mm-dd)

  createdAt: string; // ISO timestamp
  updatedAt: string;
}

export interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  location: string;
  /** Customer-visible note. */
  note: string;
  /** Staff email who logged it. */
  createdBy: string;
  createdAt: string;
}

export type QuoteStatus = "new" | "contacted" | "closed";

export interface QuoteRequest {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  destinationCountry: string;
  mode: ShipmentMode | "not_sure";
  itemDescription: string;
  estimatedWeightKg: number | null;
  status: QuoteStatus;
  createdAt: string;
}

export interface StaffUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: "admin" | "staff";
  createdAt: string;
}
