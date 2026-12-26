"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { importBackupAction } from "@/app/actions";
import { MAX_BACKUP_BYTES, type FormState } from "@/lib/form";
import { getDict, type Lang } from "@/lib/i18n";
import { CheckIcon, DownloadIcon, UploadIcon } from "./icons";
import { btnDark, cardClass, inputClass } from "./ui";

type Preview = {
  clients: number;
  stats: number;
  exportedAt: string;
  names: string[];
};

/** Reads a backup file in the browser to show a short summary before import. */
function readPreview(text: string): Preview | null {
  try {
    const data = JSON.parse(text) as {
      clients?: unknown;
      stats?: unknown;
      exportedAt?: unknown;
    };
    if (!data || !Array.isArray(data.clients)) return null;
    const names: string[] = [];
    for (const raw of data.clients) {
      if (!raw || typeof raw !== "object") continue;
      const row = raw as { slug?: unknown; name?: unknown };
      const name = typeof row.name === "string" ? row.name.trim() : "";
      const slug = typeof row.slug === "string" ? row.slug.trim() : "";
      if (name && slug) names.push(`${name} (/${slug})`);
    }
    const exportedAt =
      typeof data.exportedAt === "string" ? data.exportedAt.trim().slice(0, 10) : "";
    return {
      clients: data.clients.length,
      stats: Array.isArray(data.stats) ? data.stats.length : 0,
      exportedAt,
      names,
    };
  } catch {
    return null;
  }
}

export default function BackupBox({
  lang = "ar",
  lastBackupAt = "",
  hasSnapshot = false,
}: {
  lang?: Lang;
  /** Formatted date of the last automatic backup, or "". */
  lastBackupAt?: string;
  /** True when a copy from before the last import exists. */
  hasSnapshot?: boolean;
}) {
  const d = getDict(lang);
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    importBackupAction,
    {},
  );
  const [preview, setPreview] = useState<Preview | null>(null);
  const [pickError, setPickError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.ok && !state.error) {
      setPreview(null);
      if (formRef.current) formRef.current.reset();
    }
  }, [state]);

  async function handlePick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPreview(null);
    setPickError("");
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setPickError(d.acBackupTooBig);
      event.target.value = "";
      return;
    }
    try {
      const text = await file.text();
      const next = readPreview(text);
      if (!next) {
        setPickError(d.bbPreviewBad);
        return;
      }
      setPreview(next);
    } catch {
      setPickError(d.acBackupRead);
    }
  }

  function cancelPick() {
    setPreview(null);
    setPickError("");
    if (formRef.current) formRef.current.reset();
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <section id="backup" className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <DownloadIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{d.bbTitle}</h2>
          <p className="text-xs leading-5 text-slate-500">{d.bbDesc}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-sm font-extrabold text-slate-800">{d.bbExportTitle}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{d.bbExportText}</p>
          <a href="/api/admin/backup" download className={`${btnDark} mt-3`}>
            <DownloadIcon className="h-4 w-4" />
            {d.bbExportBtn}
          </a>
        </div>

        <form
          ref={formRef}
          action={formAction}
          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <input type="hidden" name="lang" value={lang} />
          <h3 className="text-sm font-extrabold text-slate-800">{d.bbImportTitle}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{d.bbImportText}</p>
          <input
            ref={fileRef}
            type="file"
            name="backup"
            accept=".json,application/json"
            required
            aria-label={d.bbFileAria}
            onChange={handlePick}
            className={`${inputClass} mt-3 cursor-pointer py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white`}
          />

          {pickError && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[13px] font-semibold leading-6 text-amber-800"
            >
              {pickError}
            </p>
          )}

          {preview && (
            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-xs font-extrabold text-slate-800">{d.bbPreviewTitle}</p>
              <p className="mt-1 text-[13px] font-semibold leading-6 text-slate-700">
                {d.bbPreviewInfo
                  .replace("{clients}", String(preview.clients))
                  .replace("{stats}", String(preview.stats))}
              </p>
              {preview.exportedAt && (
                <p className="text-xs text-slate-500">
                  {d.bbPreviewDate.replace("{date}", preview.exportedAt)}
                </p>
              )}
              {preview.names.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs leading-5 text-slate-600">
                  {preview.names.slice(0, 6).map((name, index) => (
                    <li key={index} className="truncate">
                      • {name}
                    </li>
                  ))}
                  {preview.names.length > 6 && (
                    <li className="font-semibold text-slate-500">
                      {d.bbPreviewMore.replace("{n}", String(preview.names.length - 6))}
                    </li>
                  )}
                </ul>
              )}
              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-600">
                {d.bbSnapshotNote}
              </p>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={pending || !preview}
              className={`${btnDark} disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {pending ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <UploadIcon className="h-4 w-4" />
              )}
              {pending ? d.bbImporting : preview ? d.bbConfirmBtn : d.bbImportBtn}
            </button>
            {preview && (
              <button
                type="button"
                onClick={cancelPick}
                disabled={pending}
                className="rounded-xl px-3 py-2.5 text-[13px] font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                {d.bbCancelBtn}
              </button>
            )}
          </div>

          {state.error && (
            <p
              aria-live="polite"
              className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-semibold leading-6 text-red-700"
            >
              {state.error}
            </p>
          )}
          {state.ok && !state.error && (
            <p
              aria-live="polite"
              className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-semibold leading-6 text-emerald-800"
            >
              <CheckIcon className="mt-1 h-4 w-4 shrink-0" />
              <span>{state.message ?? d.bbImported}</span>
            </p>
          )}
        </form>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
        <span className="font-bold text-slate-700">{d.bbAutoTitle}</span>
        <span>
          {lastBackupAt ? d.bbAutoLast.replace("{date}", lastBackupAt) : d.bbAutoNone}
        </span>
        <span className="w-full text-[11px] leading-5 text-slate-500">
          {d.bbAutoNote}
        </span>
        {(hasSnapshot || state.ok) && (
          <a
            href="/api/admin/backup?source=pre-import"
            download
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 underline-offset-2 hover:underline"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            {d.bbSnapshotLink}
          </a>
        )}
      </div>
    </section>
  );
}
