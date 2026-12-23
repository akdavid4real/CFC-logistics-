import { NextResponse } from "next/server";
import { normalizeTrackingNumber } from "@/lib/domain/tracking-number";
import { rateLimit } from "@/lib/rate-limit";
import { sealShipmentEventsQuery } from "@/lib/realtime/neon-realtime";
import { getClientIp } from "@/lib/request";

export async function GET(request: Request) {
  // Same budget as the tracking page, so this can't be used to sweep tracking numbers.
  const rl = rateLimit(`track:${await getClientIp()}`, 30, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many lookups. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  const raw = new URL(request.url).searchParams.get("trackingNumber")?.slice(0, 40) ?? "";
  const trackingNumber = normalizeTrackingNumber(raw);
  if (!/^CFC-[A-Z0-9]{8}$/.test(trackingNumber)) {
    return NextResponse.json({ error: "A valid CFC trackingNumber is required" }, { status: 400 });
  }

  const sealedQuery = await sealShipmentEventsQuery(trackingNumber);
  return NextResponse.json({
    realtimeUrl: process.env.NEON_REALTIME_URL ?? null,
    sealedQuery,
  });
}
