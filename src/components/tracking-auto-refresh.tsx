"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const CHECK_EVERY_MS = 30_000;
/** A page left open and forgotten stops asking after an hour, until someone comes back to it. */
const MAX_CHECKS = 120;

/** Reloads the tracking details when staff change the shipment. Pauses while the tab is hidden. */
export function TrackingAutoRefresh({
  shipmentId,
  updatedAt,
  statusLabel,
}: {
  shipmentId: string;
  updatedAt: string;
  statusLabel: string;
}) {
  const router = useRouter();
  const [firstSeen] = useState(updatedAt);

  useEffect(() => {
    const controller = new AbortController();
    let checks = 0;

    async function check() {
      if (document.hidden || checks >= MAX_CHECKS) return;
      checks += 1;
      try {
        const res = await fetch(`/api/track/updates?shipment=${shipmentId}`, { signal: controller.signal });
        if (!res.ok) return;
        const latest = (await res.json()) as { updatedAt: string };
        if (latest.updatedAt !== updatedAt) router.refresh();
      } catch {
        // Offline or a brief hiccup: what's on screen stays, and the next check tries again.
      }
    }

    function onVisible() {
      checks = 0;
      void check();
    }

    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router, shipmentId, updatedAt]);

  return (
    <p role="status" className="text-sm text-slate-600">
      {updatedAt === firstSeen ? "This page updates by itself." : `Just updated: ${statusLabel}.`}
    </p>
  );
}
