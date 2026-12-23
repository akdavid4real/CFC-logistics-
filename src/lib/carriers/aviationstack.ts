import "server-only";
import { CARRIER_TIMEOUT_MS } from "./types";

export interface FlightLiveInfo {
  flightNumber: string;
  airline: string | null;
  /** null when we have no live data (no API key, no record, or the service is down). */
  status: string | null;
  departureAirport: string | null;
  arrivalAirport: string | null;
  scheduledDeparture: string | null;
  scheduledArrival: string | null;
  trackerUrl: string;
}

/** Returns null when the text is not a flight number, e.g. a vessel or a free-text note. */
export async function trackFlight(reference: string): Promise<FlightLiveInfo | null> {
  const clean = reference.toUpperCase().replace(/[\s-]+/g, "");
  if (!/^(?=.*[A-Z])[A-Z0-9]{2}[A-Z]?\d{1,4}[A-Z]?$/.test(clean)) return null;

  const base: FlightLiveInfo = {
    flightNumber: clean,
    airline: null,
    status: null,
    departureAirport: null,
    arrivalAirport: null,
    scheduledDeparture: null,
    scheduledArrival: null,
    trackerUrl: `https://www.flightaware.com/live/flight/${encodeURIComponent(clean)}`,
  };
  const apiKey = process.env.AVIATIONSTACK_API_KEY;
  if (!apiKey) return base;

  try {
    // AviationStack free tier uses HTTP; paid plans support HTTPS.
    const url = `http://api.aviationstack.com/v1/flights?access_key=${encodeURIComponent(apiKey)}&flight_iata=${encodeURIComponent(clean)}&limit=1`;
    const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(CARRIER_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = (await res.json()) as {
      data?: Array<{
        flight_status?: string;
        airline?: { name?: string };
        departure?: { airport?: string; iata?: string; scheduled?: string };
        arrival?: { airport?: string; iata?: string; scheduled?: string };
      }>;
    };
    const f = json.data?.[0];
    if (!f) return base;

    const airport = (a?: { airport?: string; iata?: string }) =>
      a?.iata ? `${a.airport ?? ""} (${a.iata})`.trim() : (a?.airport ?? null);
    return {
      ...base,
      airline: f.airline?.name ?? null,
      status: f.flight_status ?? null,
      departureAirport: airport(f.departure),
      arrivalAirport: airport(f.arrival),
      scheduledDeparture: f.departure?.scheduled ?? null,
      scheduledArrival: f.arrival?.scheduled ?? null,
    };
  } catch (err) {
    console.error("AviationStack lookup failed:", err instanceof Error ? err.message : "unknown error");
    return base;
  }
}
