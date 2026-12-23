import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { generateTrackingNumber } from "@/lib/domain/tracking-number";
import type {
  QuoteRequest,
  QuoteStatus,
  Shipment,
  ShipmentStatus,
  StaffUser,
  TrackingEvent,
} from "@/lib/domain/types";
import type {
  NewEvent,
  NewQuote,
  NewShipment,
  Repository,
  ShipmentFilter,
} from "./repository";

interface Data {
  shipments: Shipment[];
  events: TrackingEvent[];
  quotes: QuoteRequest[];
  staff: StaffUser[];
}

const empty = (): Data => ({ shipments: [], events: [], quotes: [], staff: [] });

/**
 * DEV-ONLY storage: one JSON file on disk (.data/db.json).
 * It does NOT work on serverless hosts like Vercel (read-only / ephemeral disk).
 * Production uses the Supabase repository instead.
 */
export class FileRepository implements Repository {
  private file: string;
  // Serialises writes so two simultaneous requests can't corrupt the file.
  private queue: Promise<unknown> = Promise.resolve();

  constructor(file = path.join(process.cwd(), ".data", "db.json")) {
    this.file = file;
  }

  private async read(): Promise<Data> {
    try {
      return { ...empty(), ...JSON.parse(await readFile(this.file, "utf8")) };
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return empty();
      throw err;
    }
  }

  private mutate<T>(fn: (data: Data) => T): Promise<T> {
    const run = async () => {
      const data = await this.read();
      const result = fn(data);
      await mkdir(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.tmp`;
      await writeFile(tmp, JSON.stringify(data, null, 2));
      await rename(tmp, this.file); // atomic swap
      return result;
    };
    const next = this.queue.then(run, run);
    this.queue = next.catch(() => undefined);
    return next;
  }

  // ---------- shipments ----------
  async listShipments(filter: ShipmentFilter = {}) {
    const { shipments } = await this.read();
    const q = filter.search?.trim().toLowerCase();
    return shipments
      .filter((s) => (filter.status ? s.status === filter.status : true))
      .filter((s) =>
        q
          ? [s.trackingNumber, s.receiverName, s.senderName, s.destinationCountry, s.carrierTrackingNumber ?? ""]
              .join(" ")
              .toLowerCase()
              .includes(q)
          : true,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getShipment(id: string) {
    return (await this.read()).shipments.find((s) => s.id === id) ?? null;
  }

  async getShipmentByTrackingNumber(trackingNumber: string) {
    const t = trackingNumber.toUpperCase();
    return (
      (await this.read()).shipments.find(
        (s) => s.trackingNumber === t || s.carrierTrackingNumber?.toUpperCase() === t,
      ) ?? null
    );
  }

  createShipment(input: NewShipment, createdBy: string) {
    return this.mutate((data) => {
      const now = new Date().toISOString();
      let trackingNumber = generateTrackingNumber();
      while (data.shipments.some((s) => s.trackingNumber === trackingNumber)) {
        trackingNumber = generateTrackingNumber();
      }
      const shipment: Shipment = {
        ...input,
        id: randomUUID(),
        trackingNumber,
        status: "received",
        createdAt: now,
        updatedAt: now,
      };
      data.shipments.push(shipment);
      data.events.push({
        id: randomUUID(),
        shipmentId: shipment.id,
        status: "received",
        location: "CFC Warehouse, Oshodi, Lagos",
        note: "Shipment registered and received at our warehouse.",
        createdBy,
        createdAt: now,
      });
      return shipment;
    });
  }

  updateShipment(id: string, patch: Partial<NewShipment>) {
    return this.mutate((data) => {
      const s = data.shipments.find((x) => x.id === id);
      if (!s) return null;
      Object.assign(s, patch, { updatedAt: new Date().toISOString() });
      return s;
    });
  }

  // ---------- events ----------
  async listEvents(shipmentId: string) {
    return (await this.read()).events
      .filter((e) => e.shipmentId === shipmentId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async addEvent(input: NewEvent) {
    const event = await this.moveShipment(input, null);
    if (!event) throw new Error("Shipment not found");
    return event;
  }

  addEventIfStatus(input: NewEvent, expected: ShipmentStatus) {
    return this.moveShipment(input, expected);
  }

  private moveShipment(input: NewEvent, expected: ShipmentStatus | null) {
    return this.mutate((data) => {
      const shipment = data.shipments.find((s) => s.id === input.shipmentId);
      if (!shipment || (expected && shipment.status !== expected)) return null;
      const now = new Date().toISOString();
      const event: TrackingEvent = { ...input, id: randomUUID(), createdAt: now };
      data.events.push(event);
      shipment.status = input.status;
      shipment.updatedAt = now;
      return event;
    });
  }

  // ---------- quotes ----------
  createQuote(input: NewQuote) {
    return this.mutate((data) => {
      const quote: QuoteRequest = {
        ...input,
        id: randomUUID(),
        status: "new",
        createdAt: new Date().toISOString(),
      };
      data.quotes.push(quote);
      return quote;
    });
  }

  async listQuotes() {
    return (await this.read()).quotes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async setQuoteStatus(id: string, status: QuoteStatus) {
    await this.mutate((data) => {
      const q = data.quotes.find((x) => x.id === id);
      if (q) q.status = status;
    });
  }

  // ---------- staff ----------
  async findStaffByEmail(email: string) {
    const e = email.trim().toLowerCase();
    return (await this.read()).staff.find((s) => s.email === e) ?? null;
  }

  async findStaffById(id: string) {
    return (await this.read()).staff.find((s) => s.id === id) ?? null;
  }

  createStaff(input: Omit<StaffUser, "id" | "createdAt">) {
    return this.mutate((data) => {
      const email = input.email.trim().toLowerCase();
      if (data.staff.some((s) => s.email === email)) throw new Error("Email already exists");
      const user: StaffUser = {
        ...input,
        email,
        id: randomUUID(),
        createdAt: new Date().toISOString(),
      };
      data.staff.push(user);
      return user;
    });
  }

  async countStaff() {
    return (await this.read()).staff.length;
  }
}
