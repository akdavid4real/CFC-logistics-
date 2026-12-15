import "server-only";
import { headers } from "next/headers";

/** Best-effort client IP (behind Vercel/proxies the first x-forwarded-for entry). */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
