import "server-only";
import type { ShipmentStatus } from "@/lib/domain/types";
import { CARRIER_TIMEOUT_MS, type CarrierClient, type CarrierTrackingResult } from "./types";

let cachedToken: { token: string; expiresAt: number } | null = null;

function mapFedexStatus(code?: string): ShipmentStatus | null {
  const c = (code ?? "").toUpperCase();
  if (c === "DL") return "delivered";
  if (c === "OD") return "out_for_delivery";
  if (c === "DE" || c === "CA" || c === "SE") return "exception";
  if (c === "HL") return "on_hold";
  if (c === "CD" || c === "CC") return "customs";
  // AR is "arrived at a FedEx location" (any hub), not the destination country.
  if (["PU", "AR", "DP", "IT"].includes(c)) return "in_transit";
  if (c === "OC") return "processing"; // label created
  return null;
}

export class FedexClient implements CarrierClient {
  readonly name = "fedex" as const;

  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
  ) {}

  private async getToken(): Promise<string | null> {
    if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
      return cachedToken.token;
    }
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: this.clientId,
      client_secret: this.clientSecret,
    });
    const res = await fetch("https://apis.fedex.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(CARRIER_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) return null;
    cachedToken = {
      token: json.access_token,
      expiresAt: Date.now() + (json.expires_in ?? 3500) * 1000,
    };
    return cachedToken.token;
  }

  async track(carrierTrackingNumber: string): Promise<CarrierTrackingResult | null> {
    const token = await this.getToken();
    if (!token) return null;

    const res = await fetch("https://apis.fedex.com/track/v1/trackingnumbers", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        includeDetailedScans: true,
        trackingInfo: [{ trackingNumberInfo: { trackingNumber: carrierTrackingNumber } }],
      }),
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(CARRIER_TIMEOUT_MS),
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      output?: {
        completeTrackResults?: Array<{
          trackResults?: Array<{
            latestStatusDetail?: { code?: string };
            dateAndTimes?: Array<{ type?: string; dateTime?: string }>;
            scanEvents?: Array<{
              date?: string;
              eventDescription?: string;
              eventType?: string;
              scanLocation?: { city?: string; countryName?: string };
            }>;
          }>;
        }>;
      };
    };

    const tr = data.output?.completeTrackResults?.[0]?.trackResults?.[0];
    if (!tr) return null;

    const est = tr.dateAndTimes?.find((d) => d.type === "ESTIMATED_DELIVERY")?.dateTime ?? null;

    return {
      status: mapFedexStatus(tr.latestStatusDetail?.code),
      estimatedDelivery: est ? est.slice(0, 10) : null,
      events: (tr.scanEvents ?? []).map((e) => ({
        time: e.date ?? new Date().toISOString(),
        location: [e.scanLocation?.city, e.scanLocation?.countryName].filter(Boolean).join(", ") || "FedEx Network",
        description: e.eventDescription ?? "Status update",
      })),
    };
  }
}
