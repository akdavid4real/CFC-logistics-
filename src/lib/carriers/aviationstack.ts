import "server-only";

export interface FlightLiveInfo {
  flightNumber: string;
  airline: string | null;
  status: string;
  departureAirport: string | null;
  arrivalAirport: string | null;
  scheduledDeparture: string | null;
  scheduledArrival: string | null;
  trackerUrl: string;
  liveApiConnected: boolean;
}

export async function trackFlight(flightNumber: string): Promise<FlightLiveInfo> {
  const clean = flightNumber.trim().toUpperCase().replace(/\s+/g, "");
  const trackerUrl = `https://www.flightaware.com/live/flight/${encodeURIComponent(clean)}`;
  const apiKey = process.env.AVIATIONSTACK_API_KEY;

  if (!apiKey) {
    return {
      flightNumber: clean,
      airline: null,
      status: "Live API key not configured",
      departureAirport: null,
      arrivalAirport: null,
      scheduledDeparture: null,
      scheduledArrival: null,
      trackerUrl,
      liveApiConnected: false,
    };
  }

  try {
    // AviationStack free tier uses HTTP; paid plans support HTTPS.
    const url = `http://api.aviationstack.com/v1/flights?access_key=${encodeURIComponent(apiKey)}&flight_iata=${encodeURIComponent(clean)}&limit=1`;
    const res = await fetch(url, { next: { revalidate: 300 } });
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
    if (!f) {
      return {
        flightNumber: clean,
        airline: null,
        status: "No active flight record found",
        departureAirport: null,
        arrivalAirport: null,
        scheduledDeparture: null,
        scheduledArrival: null,
        trackerUrl,
        liveApiConnected: true,
      };
    }

    return {
      flightNumber: clean,
      airline: f.airline?.name ?? null,
      status: f.flight_status ?? "scheduled",
      departureAirport: f.departure?.iata
        ? `${f.departure.airport ?? ""} (${f.departure.iata})`.trim()
        : (f.departure?.airport ?? null),
      arrivalAirport: f.arrival?.iata
        ? `${f.arrival.airport ?? ""} (${f.arrival.iata})`.trim()
        : (f.arrival?.airport ?? null),
      scheduledDeparture: f.departure?.scheduled ?? null,
      scheduledArrival: f.arrival?.scheduled ?? null,
      trackerUrl,
      liveApiConnected: true,
    };
  } catch {
    return {
      flightNumber: clean,
      airline: null,
      status: "Unable to reach AviationStack",
      departureAirport: null,
      arrivalAirport: null,
      scheduledDeparture: null,
      scheduledArrival: null,
      trackerUrl,
      liveApiConnected: true,
    };
  }
}
