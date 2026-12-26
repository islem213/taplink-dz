"use client";

import { useEffect, useState } from "react";
import { copyText } from "./clipboard";
import { cardClass } from "./ui";
import { waLink } from "@/lib/format";
import { getDict, type Lang } from "@/lib/i18n";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalIcon,
  LinkIcon,
  QrIcon,
  WhatsAppIcon,
} from "./icons";

function UrlRow({
  label,
  url,
  onCopy,
  copied,
  href,
  copyLabel,
  copiedLabel,
  openLabel,
}: {
  label: string;
  url: string;
  onCopy: () => void;
  copied: boolean;
  href?: string;
  copyLabel: string;
  copiedLabel: string;
  openLabel: string;
}) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-bold text-slate-700">{label}</p>
      <div className="flex items-center gap-2">
        <div
          dir="ltr"
          title={url}
          className="min-w-0 flex-1 truncate rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-[13px] font-medium text-slate-600"
        >
          {url}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-[13px] font-bold text-white transition hover:bg-slate-700"
        >
          {copied ? (
            <CheckIcon className="h-4 w-4" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
          {copied ? copiedLabel : copyLabel}
        </button>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title={openLabel}
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-50"
          >
            <ExternalIcon className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
}

export default function ShareBox({
  slug,
  editToken,
  whatsapp = "",
  lang = "ar",
}: {
  slug: string;
  editToken: string;
  /** Client WhatsApp number: enables direct sending to the client. */
  whatsapp?: string;
  lang?: Lang;
}) {
  const d = getDict(lang);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState<"page" | "edit" | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const pageUrl = origin ? `${origin}/${slug}` : `/${slug}`;
  const editUrl = origin
    ? `${origin}/edit/${slug}?token=${editToken}`
    : `/edit/${slug}?token=${editToken}`;
  const qrUrl = origin ? `${origin}/api/qr/${slug}` : `/api/qr/${slug}`;
  const message = d.sbWaText
    .replace("{page}", pageUrl)
    .replace("{qr}", qrUrl)
    .replace("{edit}", editUrl);
  const waShare = `https://wa.me/?text=${encodeURIComponent(message)}`;
  const waClient = whatsapp ? waLink(whatsapp, message) : "";

  async function handleCopy(text: string, kind: "page" | "edit") {
    if (!origin) return;
    if (await copyText(text)) {
      setCopied(kind);
      window.setTimeout(() => {
        setCopied((current) => (current === kind ? null : current));
      }, 1800);
    }
  }

  return (
    <section id="share" className={`${cardClass} scroll-mt-24 p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <QrIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{d.sbTitle}</h2>
          <p className="text-xs text-slate-500">{d.sbDesc}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <UrlRow
            label={d.sbPageLabel}
            url={pageUrl}
            href={`/${slug}`}
            onCopy={() => handleCopy(pageUrl, "page")}
            copied={copied === "page"}
            copyLabel={d.sbCopy}
            copiedLabel={d.sbCopied}
            openLabel={d.openLink}
          />
          <UrlRow
            label={d.sbEditLabel}
            url={editUrl}
            onCopy={() => handleCopy(editUrl, "edit")}
            copied={copied === "edit"}
            copyLabel={d.sbCopy}
            copiedLabel={d.sbCopied}
            openLabel={d.openLink}
          />
          <p className="flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-5 text-slate-500">
            <LinkIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {d.sbEditNote}
          </p>
          <div className="flex flex-wrap gap-2">
            {waClient && (
              <a
                href={waClient}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-[#1fb958]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {d.sbSendClient}
              </a>
            )}
            <a
              href={waShare}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
              {d.sbWa}
            </a>
            <a
              href={`/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ExternalIcon className="h-4 w-4" />
              {d.sbPreview}
            </a>
            <a
              href={`/admin/${slug}/pack`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <QrIcon className="h-4 w-4" />
              {d.sbPack}
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 justify-self-center rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:justify-self-end">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/qr/${slug}`}
            alt={d.sbQrAlt.replace("{slug}", slug)}
            width={176}
            height={176}
            className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
          />
          <a
            href={`/api/qr/${slug}?download=1`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline"
          >
            <DownloadIcon className="h-4 w-4" />
            {d.sbQrDownload}
          </a>
        </div>
      </div>
    </section>
  );
}
