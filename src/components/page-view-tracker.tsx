"use client";

import { useEffect } from "react";
import { trackEvent } from "./tracker";

const counted = new Set<string>();

function sourceFromUrl(): "nfc" | "qr" | "link" {
  try {
    const src = new URLSearchParams(window.location.search).get("src");
    if (src === "nfc" || src === "qr") return src;
  } catch {
    /* ignore bad URL */
  }
  return "link";
}

/** Counts one page visit per page load. Renders nothing. */
export default function PageViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    if (counted.has(slug)) return;
    counted.add(slug);
    trackEvent(slug, { type: "view", source: sourceFromUrl() });
  }, [slug]);

  return null;
}
