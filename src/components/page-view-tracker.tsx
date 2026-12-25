"use client";

import { useEffect } from "react";
import { trackEvent } from "./tracker";

const counted = new Set<string>();

/** Counts one page visit per page load. Renders nothing. */
export default function PageViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    if (counted.has(slug)) return;
    counted.add(slug);
    trackEvent(slug, { type: "view" });
  }, [slug]);

  return null;
}
