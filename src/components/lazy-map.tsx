"use client";

import { useState } from "react";
import { MapPinIcon } from "./icons";

/**
 * Loads the Google Maps iframe only after a tap, so phone pages stay light.
 * The box keeps a fixed height in both states (no layout jump).
 */
export default function LazyMap({
  src,
  title,
  showLabel,
}: {
  src: string;
  title: string;
  showLabel: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="h-44 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      {shown ? (
        <iframe
          title={title}
          src={src}
          className="h-full w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setShown(true)}
          className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25"
        >
          <MapPinIcon className="h-6 w-6 text-emerald-600" />
          {showLabel}
        </button>
      )}
    </div>
  );
}
