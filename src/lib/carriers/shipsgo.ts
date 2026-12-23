import "server-only";
import { CARRIER_TIMEOUT_MS } from "./types";

export interface SeaContainerLiveInfo {
  reference: string;
  shippingLine: string | null;
  vesselName: string | null;
  /** null when we have no live data (no API key, no record, or the service is down). */
  status: string | null;
  pol: string | null;
  pod: string | null;
  eta: string | null;
  trackerUrl: string;
}

/** Returns null unless the text is a container number (4 letters + 7 digits), e.g. a vessel name. */
export async function trackSeaContainer(reference: string): Promise<SeaContainerLiveInfo | null> {
  const clean = reference.toUpperCase().replace(/[\s-]+/g, "");
  if (!/^[A-Z]{4}\d{7}$/.test(clean)) return null;

  const base: SeaContainerLiveInfo = {
    reference: clean,
    shippingLine: null,
    vesselName: null,
    status: null,
    pol: null,
    pod: null,
    eta: null,
    trackerUrl: `https://www.shipsgo.com/container-tracking?container=${encodeURIComponent(clean)}`,
  };
  const apiKey = process.env.SHIPSGO_API_KEY;
  if (!apiKey) return base;

  try {
    const url = `https://shipsgo.com/api/v1.2/ContainerService/GetContainerInfo/?authCode=${encodeURIComponent(apiKey)}&requestId=${encodeURIComponent(clean)}`;
    const res = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(CARRIER_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = (await res.json()) as Array<{
      ShippingLine?: string;
      Vessel?: string;
      Status?: string;
      Pol?: string;
      Pod?: string;
      ArrivalDate?: string;
    }>;
    const c = Array.isArray(data) ? data[0] : null;
    if (!c) return base;

    return {
      ...base,
      shippingLine: c.ShippingLine ?? null,
      vesselName: c.Vessel ?? null,
      status: c.Status ?? null,
      pol: c.Pol ?? null,
      pod: c.Pod ?? null,
      eta: c.ArrivalDate ?? null,
    };
  } catch (err) {
    console.error("ShipsGo lookup failed:", err instanceof Error ? err.message : "unknown error");
    return base;
  }
}
