type TrackPayload =
  | { type: "view"; source?: "nfc" | "qr" | "link" }
  | { type: "click"; target: string };

/** Sends one small tracking event without waiting for a reply. */
export function trackEvent(slug: string, payload: TrackPayload): void {
  const url = `/api/track/${slug}`;
  const data = JSON.stringify(payload);
  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([data], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
  } catch {
    /* fall back to fetch */
  }
  try {
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: data,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}
