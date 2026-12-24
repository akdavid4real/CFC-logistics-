import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

/**
 * Tells an open tracking page whether its shipment changed. Returns a timestamp only.
 *
 * Takes the shipment's random id, not its tracking number, so it can have a roomier
 * rate limit (many phones share one mobile IP) without helping anyone guess numbers.
 */
export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const rl = rateLimit(`track-updates:${await getClientIp()}`, 240, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { ...headers, "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("shipment"));
  if (!id.success) return NextResponse.json({ error: "Invalid shipment" }, { status: 400, headers });

  const shipment = await getDb().getShipment(id.data);
  if (!shipment) return NextResponse.json({ error: "Not found" }, { status: 404, headers });
  return NextResponse.json({ updatedAt: shipment.updatedAt }, { headers });
}
