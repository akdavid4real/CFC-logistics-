import "server-only";
import { generateTrackingNumber } from "@/lib/domain/tracking-number";
import type {
  Carrier,
  QuoteRequest,
  QuoteStatus,
  Shipment,
  ShipmentMode,
  ShipmentStatus,
  StaffUser,
  TrackingEvent,
} from "@/lib/domain/types";
import { getPool } from "./pool";
import type {
  NewEvent,
  NewQuote,
  NewShipment,
  Repository,
  ShipmentFilter,
} from "./repository";

interface ShipmentRow {
  id: string;
  tracking_number: string;
  mode: ShipmentMode;
  carrier: Carrier;
  carrier_tracking_number: string | null;
  status: ShipmentStatus;
  sender_name: string;
  sender_phone: string;
  receiver_name: string;
  receiver_phone: string;
  receiver_address: string;
  destination_country: string;
  destination_city: string;
  description: string;
  packages: number;
  weight_kg: string | null;
  volume_cbm: string | null;
  vessel_or_flight: string | null;
  estimated_delivery: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface EventRow {
  id: string;
  shipment_id: string;
  status: ShipmentStatus;
  location: string;
  note: string;
  created_by: string;
  created_at: Date | string;
}

interface QuoteRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  destination_country: string;
  mode: ShipmentMode | "not_sure";
  item_description: string;
  estimated_weight_kg: string | null;
  status: QuoteStatus;
  created_at: Date | string;
}

interface StaffRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: "admin" | "staff";
  created_at: Date | string;
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function toIsoDate(val: Date | string | null): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.slice(0, 10);
  // The driver parses a DATE as local midnight. toISOString() would shift it to the
  // previous day anywhere east of UTC (Lagos included), so read the local parts back.
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${val.getFullYear()}-${pad(val.getMonth() + 1)}-${pad(val.getDate())}`;
}

function mapShipment(r: ShipmentRow): Shipment {
  return {
    id: r.id,
    trackingNumber: r.tracking_number,
    mode: r.mode,
    carrier: r.carrier,
    carrierTrackingNumber: r.carrier_tracking_number,
    status: r.status,
    senderName: r.sender_name,
    senderPhone: r.sender_phone,
    receiverName: r.receiver_name,
    receiverPhone: r.receiver_phone,
    receiverAddress: r.receiver_address,
    destinationCountry: r.destination_country,
    destinationCity: r.destination_city,
    description: r.description,
    packages: r.packages,
    weightKg: r.weight_kg !== null ? Number(r.weight_kg) : null,
    volumeCbm: r.volume_cbm !== null ? Number(r.volume_cbm) : null,
    vesselOrFlight: r.vessel_or_flight,
    estimatedDelivery: toIsoDate(r.estimated_delivery),
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at),
  };
}

function mapEvent(r: EventRow): TrackingEvent {
  return {
    id: r.id,
    shipmentId: r.shipment_id,
    status: r.status,
    location: r.location,
    note: r.note,
    createdBy: r.created_by,
    createdAt: toIso(r.created_at),
  };
}

function mapQuote(r: QuoteRow): QuoteRequest {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email,
    destinationCountry: r.destination_country,
    mode: r.mode,
    itemDescription: r.item_description,
    estimatedWeightKg: r.estimated_weight_kg !== null ? Number(r.estimated_weight_kg) : null,
    status: r.status,
    createdAt: toIso(r.created_at),
  };
}

function mapStaff(r: StaffRow): StaffUser {
  return {
    id: r.id,
    email: r.email,
    name: r.name,
    passwordHash: r.password_hash,
    role: r.role,
    createdAt: toIso(r.created_at),
  };
}

export class NeonRepository implements Repository {
  async listShipments(filter: ShipmentFilter = {}): Promise<Shipment[]> {
    const pool = getPool();
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.status) {
      params.push(filter.status);
      conditions.push(`status = $${params.length}`);
    }

    const q = filter.search?.trim();
    if (q) {
      params.push(`%${q}%`);
      const p = `$${params.length}`;
      conditions.push(
        `(tracking_number ilike ${p} or receiver_name ilike ${p} or sender_name ilike ${p} or destination_country ilike ${p} or coalesce(carrier_tracking_number, '') ilike ${p})`,
      );
    }

    const where = conditions.length ? `where ${conditions.join(" and ")}` : "";
    const { rows } = await pool.query<ShipmentRow>(
      `select * from shipments ${where} order by created_at desc`,
      params,
    );
    return rows.map(mapShipment);
  }

  async getShipment(id: string): Promise<Shipment | null> {
    const pool = getPool();
    const { rows } = await pool.query<ShipmentRow>(
      `select * from shipments where id = $1`,
      [id],
    );
    return rows[0] ? mapShipment(rows[0]) : null;
  }

  async getShipmentByTrackingNumber(trackingNumber: string): Promise<Shipment | null> {
    const pool = getPool();
    const t = trackingNumber.toUpperCase();
    const { rows } = await pool.query<ShipmentRow>(
      `select * from shipments where tracking_number = $1 or upper(carrier_tracking_number) = $1 limit 1`,
      [t],
    );
    return rows[0] ? mapShipment(rows[0]) : null;
  }

  async createShipment(input: NewShipment, createdBy: string): Promise<Shipment> {
    // Shipment + first event in one statement: both are saved or neither is.
    // A taken tracking number inserts nothing, so we just try another.
    for (let attempt = 0; attempt < 5; attempt++) {
      const { rows } = await getPool().query<ShipmentRow>(
        `with s as (
           insert into shipments (
             tracking_number, mode, carrier, carrier_tracking_number, status,
             sender_name, sender_phone, receiver_name, receiver_phone, receiver_address,
             destination_country, destination_city, description, packages,
             weight_kg, volume_cbm, vessel_or_flight, estimated_delivery
           ) values (
             $1, $2, $3, $4, 'received',
             $5, $6, $7, $8, $9,
             $10, $11, $12, $13,
             $14, $15, $16, $17
           )
           on conflict (tracking_number) do nothing
           returning *
         ), e as (
           insert into tracking_events (shipment_id, status, location, note, created_by)
           select s.id, 'received'::shipment_status, $18::text, $19::text, $20::text from s
         )
         select * from s`,
        [
          generateTrackingNumber(),
          input.mode,
          input.carrier,
          input.carrierTrackingNumber,
          input.senderName,
          input.senderPhone,
          input.receiverName,
          input.receiverPhone,
          input.receiverAddress,
          input.destinationCountry,
          input.destinationCity,
          input.description,
          input.packages,
          input.weightKg,
          input.volumeCbm,
          input.vesselOrFlight,
          input.estimatedDelivery,
          "CFC Warehouse, Oshodi, Lagos",
          "Shipment registered and received at our warehouse.",
          createdBy,
        ],
      );
      if (rows[0]) return mapShipment(rows[0]);
    }
    throw new Error("Could not generate a unique tracking number");
  }

  async updateShipment(id: string, patch: Partial<NewShipment>): Promise<Shipment | null> {
    const pool = getPool();
    const fieldMap: Record<keyof NewShipment, string> = {
      mode: "mode",
      carrier: "carrier",
      carrierTrackingNumber: "carrier_tracking_number",
      senderName: "sender_name",
      senderPhone: "sender_phone",
      receiverName: "receiver_name",
      receiverPhone: "receiver_phone",
      receiverAddress: "receiver_address",
      destinationCountry: "destination_country",
      destinationCity: "destination_city",
      description: "description",
      packages: "packages",
      weightKg: "weight_kg",
      volumeCbm: "volume_cbm",
      vesselOrFlight: "vessel_or_flight",
      estimatedDelivery: "estimated_delivery",
    };

    const sets: string[] = [];
    const params: unknown[] = [];

    for (const [k, col] of Object.entries(fieldMap) as [keyof NewShipment, string][]) {
      if (k in patch) {
        params.push(patch[k] ?? null);
        sets.push(`${col} = $${params.length}`);
      }
    }

    if (sets.length === 0) return this.getShipment(id);

    sets.push(`updated_at = now()`);
    params.push(id);
    const { rows } = await pool.query<ShipmentRow>(
      `update shipments set ${sets.join(", ")} where id = $${params.length} returning *`,
      params,
    );
    return rows[0] ? mapShipment(rows[0]) : null;
  }

  async listEvents(shipmentId: string): Promise<TrackingEvent[]> {
    const pool = getPool();
    const { rows } = await pool.query<EventRow>(
      `select * from tracking_events where shipment_id = $1 order by created_at desc`,
      [shipmentId],
    );
    return rows.map(mapEvent);
  }

  async addEvent(input: NewEvent): Promise<TrackingEvent> {
    const event = await this.moveShipment(input, null);
    if (!event) throw new Error("Shipment not found");
    return event;
  }

  addEventIfStatus(input: NewEvent, expected: ShipmentStatus): Promise<TrackingEvent | null> {
    return this.moveShipment(input, expected);
  }

  /** Status change + history entry in one statement, so they can never disagree. */
  private async moveShipment(input: NewEvent, expected: ShipmentStatus | null): Promise<TrackingEvent | null> {
    const { rows } = await getPool().query<EventRow>(
      `with s as (
         update shipments set status = $2::shipment_status, updated_at = now()
         where id = $1::uuid and ($6::shipment_status is null or status = $6::shipment_status)
         returning id
       )
       insert into tracking_events (shipment_id, status, location, note, created_by)
       select s.id, $2::shipment_status, $3::text, $4::text, $5::text from s
       returning *`,
      [input.shipmentId, input.status, input.location, input.note, input.createdBy, expected],
    );
    return rows[0] ? mapEvent(rows[0]) : null;
  }

  async createQuote(input: NewQuote): Promise<QuoteRequest> {
    const pool = getPool();
    const { rows } = await pool.query<QuoteRow>(
      `insert into quote_requests (
        name, phone, email, destination_country, mode, item_description, estimated_weight_kg
      ) values ($1, $2, $3, $4, $5, $6, $7) returning *`,
      [
        input.name,
        input.phone,
        input.email,
        input.destinationCountry,
        input.mode,
        input.itemDescription,
        input.estimatedWeightKg,
      ],
    );
    return mapQuote(rows[0]);
  }

  async listQuotes(): Promise<QuoteRequest[]> {
    const pool = getPool();
    const { rows } = await pool.query<QuoteRow>(
      `select * from quote_requests order by created_at desc`,
    );
    return rows.map(mapQuote);
  }

  async setQuoteStatus(id: string, status: QuoteStatus): Promise<void> {
    const pool = getPool();
    await pool.query(`update quote_requests set status = $1 where id = $2`, [status, id]);
  }

  async findStaffByEmail(email: string): Promise<StaffUser | null> {
    const pool = getPool();
    const { rows } = await pool.query<StaffRow>(
      `select * from staff_users where email = $1`,
      [email.toLowerCase()],
    );
    return rows[0] ? mapStaff(rows[0]) : null;
  }

  async findStaffById(id: string): Promise<StaffUser | null> {
    const pool = getPool();
    const { rows } = await pool.query<StaffRow>(
      `select * from staff_users where id = $1`,
      [id],
    );
    return rows[0] ? mapStaff(rows[0]) : null;
  }

  async createStaff(input: Omit<StaffUser, "id" | "createdAt">): Promise<StaffUser> {
    const pool = getPool();
    const { rows } = await pool.query<StaffRow>(
      `insert into staff_users (email, name, password_hash, role)
       values ($1, $2, $3, $4) returning *`,
      [input.email.toLowerCase(), input.name, input.passwordHash, input.role],
    );
    return mapStaff(rows[0]);
  }

  async countStaff(): Promise<number> {
    const pool = getPool();
    const { rows } = await pool.query<{ count: string }>(
      `select count(*)::text as count from staff_users`,
    );
    return Number(rows[0]?.count ?? 0);
  }
}
