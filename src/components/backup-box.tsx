"use client";

import { useActionState } from "react";
import { importBackupAction } from "@/app/actions";
import type { FormState } from "@/lib/form";
import { getDict, type Lang } from "@/lib/i18n";
import { CheckIcon, DownloadIcon, UploadIcon } from "./icons";
import { btnDark, cardClass, inputClass } from "./ui";

export default function BackupBox({
  lang = "ar",
  lastBackupAt = "",
}: {
  lang?: Lang;
  /** Formatted date of the last automatic backup, or "". */
  lastBackupAt?: string;
}) {
  const d = getDict(lang);
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    importBackupAction,
    {},
  );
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
          action={formAction}
          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <input type="hidden" name="lang" value={lang} />
          <h3 className="text-sm font-extrabold text-slate-800">{d.bbImportTitle}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{d.bbImportText}</p>
          <input
            type="file"
            name="backup"
            accept=".json,application/json"
            required
            aria-label={d.bbFileAria}
            className={`${inputClass} mt-3 cursor-pointer py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white`}
          />
          <button
            type="submit"
            disabled={pending}
            className={`${btnDark} mt-3 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {pending ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <UploadIcon className="h-4 w-4" />
            )}
            {pending ? d.bbImporting : d.bbImportBtn}
          </button>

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
      </div>
    </section>
  );
}
