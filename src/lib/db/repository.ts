import type {
  QuoteRequest,
  QuoteStatus,
  Shipment,
  ShipmentStatus,
  StaffUser,
  TrackingEvent,
} from "@/lib/domain/types";

export type NewShipment = Omit<
  Shipment,
  "id" | "trackingNumber" | "status" | "createdAt" | "updatedAt"
>;

export type NewQuote = Omit<QuoteRequest, "id" | "status" | "createdAt">;

export type NewEvent = Omit<TrackingEvent, "id" | "createdAt">;

export interface ShipmentFilter {
  search?: string;
  status?: ShipmentStatus;
}

/**
 * Everything the app needs from storage. Pages and actions depend ONLY on this
 * interface, so swapping the local JSON store for Supabase is one new file
 * (supabase-repository.ts) and one line in db/index.ts.
 */
export interface Repository {
  // shipments
  listShipments(filter?: ShipmentFilter): Promise<Shipment[]>;
  getShipment(id: string): Promise<Shipment | null>;
  getShipmentByTrackingNumber(trackingNumber: string): Promise<Shipment | null>;
  createShipment(input: NewShipment, createdBy: string): Promise<Shipment>;
  updateShipment(id: string, patch: Partial<NewShipment>): Promise<Shipment | null>;

  // tracking events (adding one also moves the shipment to that status)
  listEvents(shipmentId: string): Promise<TrackingEvent[]>;
  addEvent(input: NewEvent): Promise<TrackingEvent>;
  /** Same, but only if the shipment is still at `expected`; otherwise saves nothing and returns null. */
  addEventIfStatus(input: NewEvent, expected: ShipmentStatus): Promise<TrackingEvent | null>;

  // quotes
  createQuote(input: NewQuote): Promise<QuoteRequest>;
  listQuotes(): Promise<QuoteRequest[]>;
  setQuoteStatus(id: string, status: QuoteStatus): Promise<void>;

  // staff
  findStaffByEmail(email: string): Promise<StaffUser | null>;
  findStaffById(id: string): Promise<StaffUser | null>;
  createStaff(input: Omit<StaffUser, "id" | "createdAt">): Promise<StaffUser>;
  countStaff(): Promise<number>;
}
