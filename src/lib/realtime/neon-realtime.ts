import "server-only";
import { createRealtime, rawSql } from "@neon/realtime/server";

function getDbNameFromUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) return "neondb";
  try {
    const pathname = new URL(url).pathname.replace(/^\//, "");
    return pathname || "neondb";
  } catch {
    return "neondb";
  }
}

const g = globalThis as unknown as {
  __neonRealtime?: ReturnType<typeof createRealtime>;
};

export function getRealtime() {
  if (!g.__neonRealtime) {
    const secret = process.env.NEON_REALTIME_SECRET;
    if (!secret) {
      throw new Error("NEON_REALTIME_SECRET is not set. Run `neon deploy` to pull Neon env vars.");
    }
    g.__neonRealtime = createRealtime({
      secret,
      db: getDbNameFromUrl(),
    });
  }
  return g.__neonRealtime;
}

export interface LiveTrackingEventRow {
  id: string;
  shipment_id: string;
  status: string;
  location: string;
  note: string;
  created_at: string;
}

export async function sealShipmentEventsQuery(trackingNumber: string) {
  const realtime = getRealtime();
  const query = rawSql<LiveTrackingEventRow>(
    `SELECT tracking_events.id, tracking_events.shipment_id, tracking_events.status,
            tracking_events.location, tracking_events.note, tracking_events.created_at
     FROM tracking_events
     INNER JOIN shipments ON shipments.id = tracking_events.shipment_id
     WHERE shipments.tracking_number = $1
     ORDER BY tracking_events.created_at DESC
     LIMIT 50`,
    [trackingNumber.toUpperCase()],
  );
  return realtime.seal({ query });
}
