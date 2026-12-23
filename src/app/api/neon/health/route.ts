import { NextResponse } from "next/server";
import { getStaff } from "@/lib/auth/dal";
import { getPool } from "@/lib/db/pool";
import { sealShipmentEventsQuery } from "@/lib/realtime/neon-realtime";
import { deleteObject, getObjectText, uploadObject } from "@/lib/storage/neon-storage";

/** Staff only: it reveals shipment counts and writes to storage on every call. */
export async function GET() {
  const staff = await getStaff();
  if (!staff) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const results: Record<string, unknown> = {};

  // 1. Postgres check
  const pool = getPool();
  const pgRes = await pool.query<{ ok: number; shipments_count: string }>(
    `select 1 as ok, (select count(*)::text from shipments) as shipments_count`,
  );
  results.postgres = {
    ok: pgRes.rows[0]?.ok === 1,
    shipmentsCount: Number(pgRes.rows[0]?.shipments_count ?? 0),
  };

  // 2. Object Storage check (put -> get -> delete)
  const key = `_healthcheck/${Date.now()}-${Math.random().toString(36).slice(2)}.txt`;
  const payload = `neon-storage-ok-${Date.now()}`;
  await uploadObject(key, payload, "text/plain");
  const readBack = await getObjectText(key);
  await deleteObject(key);
  results.objectStorage = {
    ok: readBack === payload,
    bucket: "uploads",
  };

  // 3. Realtime check (seal live query)
  const sealed = await sealShipmentEventsQuery("CFC-HEALTHCHECK");
  results.realtime = {
    ok: Boolean(sealed && process.env.NEON_REALTIME_URL),
    realtimeUrlConfigured: Boolean(process.env.NEON_REALTIME_URL),
  };

  return NextResponse.json({ status: "ok", services: results });
}
