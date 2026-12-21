import { NextResponse } from "next/server";
import { sealShipmentEventsQuery } from "@/lib/realtime/neon-realtime";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const trackingNumber = searchParams.get("trackingNumber")?.trim();
  if (!trackingNumber) {
    return NextResponse.json({ error: "trackingNumber query param is required" }, { status: 400 });
  }

  const sealedQuery = await sealShipmentEventsQuery(trackingNumber);
  return NextResponse.json({
    realtimeUrl: process.env.NEON_REALTIME_URL ?? null,
    sealedQuery,
  });
}
