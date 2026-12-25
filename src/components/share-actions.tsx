"use client";

import { useState } from "react";
import { trackEvent } from "./tracker";
import { copyText } from "./clipboard";
import { CheckIcon, LinkIcon, ShareIcon } from "./icons";
import { getDict, type Lang } from "@/lib/i18n";

export default function ShareActions({
  slug,
  title,
  lang = "ar",
}: {
  slug: string;
  title: string;
  lang?: Lang;
}) {
  const d = getDict(lang);
  const [copied, setCopied] = useState(false);

  function pageUrl(): string {
    return `${window.location.origin}/${slug}`;
  }

  function showCopied() {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function handleCopy() {
    if (await copyText(pageUrl())) {
      trackEvent(slug, { type: "click", target: "copy_link" });
      showCopied();
    }
  }

  async function handleShare() {
    const url = pageUrl();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: title, url });
        trackEvent(slug, { type: "click", target: "share" });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    // The browser cannot open a share sheet: copy the link instead.
    if (await copyText(url)) {
      trackEvent(slug, { type: "click", target: "share" });
      showCopied();
    }
  }

  const buttonClass =
    "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-bold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/60 active:scale-[0.98]";

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
      <button type="button" onClick={handleShare} className={buttonClass}>
        <ShareIcon className="h-4 w-4 text-emerald-700" />
        {d.sharePage}
      </button>
      <button type="button" onClick={handleCopy} className={buttonClass}>
        {copied ? (
          <CheckIcon className="h-4 w-4 text-emerald-700" />
        ) : (
          <LinkIcon className="h-4 w-4 text-emerald-700" />
        )}
        {copied ? d.copiedLink : d.copyLink}
      </button>
    </div>
  );
}
