import "server-only";

export interface SeaContainerLiveInfo {
  reference: string;
  shippingLine: string | null;
  vesselName: string | null;
  status: string;
  pol: string | null;
  pod: string | null;
  eta: string | null;
  trackerUrl: string;
  liveApiConnected: boolean;
}

export async function trackSeaContainer(reference: string): Promise<SeaContainerLiveInfo> {
  const clean = reference.trim().toUpperCase();
  const trackerUrl = `https://www.shipsgo.com/container-tracking?container=${encodeURIComponent(clean)}`;
  const apiKey = process.env.SHIPSGO_API_KEY;

  if (!apiKey) {
    return {
      reference: clean,
      shippingLine: null,
      vesselName: null,
      status: "Live API key not configured",
      pol: null,
      pod: null,
      eta: null,
      trackerUrl,
      liveApiConnected: false,
    };
  }

  try {
    const url = `https://shipsgo.com/api/v1.2/ContainerService/GetContainerInfo/?authCode=${encodeURIComponent(apiKey)}&requestId=${encodeURIComponent(clean)}`;
    const res = await fetch(url, { next: { revalidate: 600 } });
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
    if (!c) {
      return {
        reference: clean,
        shippingLine: null,
        vesselName: null,
        status: "No container record found",
        pol: null,
        pod: null,
        eta: null,
        trackerUrl,
        liveApiConnected: true,
      };
    }

    return {
      reference: clean,
      shippingLine: c.ShippingLine ?? null,
      vesselName: c.Vessel ?? null,
      status: c.Status ?? "In Transit",
      pol: c.Pol ?? null,
      pod: c.Pod ?? null,
      eta: c.ArrivalDate ?? null,
      trackerUrl,
      liveApiConnected: true,
    };
  } catch {
    return {
      reference: clean,
      shippingLine: null,
      vesselName: null,
      status: "Unable to reach ShipsGo",
      pol: null,
      pod: null,
      eta: null,
      trackerUrl,
      liveApiConnected: true,
    };
  }
}
