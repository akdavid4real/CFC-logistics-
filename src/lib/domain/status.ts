import type { ShipmentMode, ShipmentStatus } from "./types";

export const statusMeta: Record<
  ShipmentStatus,
  { label: string; description: string; tone: "blue" | "green" | "amber" | "red" | "slate" }
> = {
  received: {
    label: "Received at CFC warehouse",
    description: "Your goods have arrived at our Lagos warehouse.",
    tone: "blue",
  },
  processing: {
    label: "Processing & packing",
    description: "We are weighing, packing and consolidating your cargo.",
    tone: "blue",
  },
  departed_nigeria: {
    label: "Departed Nigeria",
    description: "Your cargo has left Nigeria.",
    tone: "blue",
  },
  in_transit: {
    label: "In transit",
    description: "Your cargo is on its way to the destination country.",
    tone: "blue",
  },
  arrived_destination: {
    label: "Arrived in destination country",
    description: "Your cargo has arrived and is being processed locally.",
    tone: "blue",
  },
  customs: {
    label: "Customs clearance",
    description: "Your cargo is being cleared by customs.",
    tone: "amber",
  },
  out_for_delivery: {
    label: "Out for delivery",
    description: "Your cargo is on its way to the delivery address.",
    tone: "blue",
  },
  delivered: {
    label: "Delivered",
    description: "Your cargo has been delivered.",
    tone: "green",
  },
  on_hold: {
    label: "On hold",
    description: "Your shipment is temporarily on hold. Please contact us.",
    tone: "amber",
  },
  exception: {
    label: "Delivery exception",
    description: "There is an issue with this shipment. Please contact us.",
    tone: "red",
  },
};

/** Happy-path order used for the progress bar. Hold / exception are side states. */
export const progressFlow: Record<ShipmentMode, ShipmentStatus[]> = {
  sea: [
    "received",
    "processing",
    "departed_nigeria",
    "in_transit",
    "arrived_destination",
    "customs",
    "out_for_delivery",
    "delivered",
  ],
  air: [
    "received",
    "processing",
    "departed_nigeria",
    "arrived_destination",
    "customs",
    "out_for_delivery",
    "delivered",
  ],
  express: ["received", "processing", "in_transit", "customs", "out_for_delivery", "delivered"],
};

export const modeLabel: Record<ShipmentMode, string> = {
  sea: "Sea freight",
  air: "Air freight",
  express: "Express (DHL / FedEx)",
};

export const allStatuses = Object.keys(statusMeta) as ShipmentStatus[];

/** 0-100 position of a status on the mode's happy path. Side states return null. */
export function progressPercent(mode: ShipmentMode, status: ShipmentStatus): number | null {
  const flow = progressFlow[mode];
  const i = flow.indexOf(status);
  if (i === -1) return null;
  return Math.round((i / (flow.length - 1)) * 100);
}
