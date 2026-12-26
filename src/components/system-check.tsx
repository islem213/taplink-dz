"use client";

import { useActionState } from "react";
import { testStorageAction } from "@/app/actions";
import type { FormState } from "@/lib/form";
import { getDict, type Lang } from "@/lib/i18n";
import type { CheckStatus } from "@/lib/system-check";
import { CheckIcon } from "./icons";
import { btnDark, cardClass } from "./ui";

export type SystemRow = {
  label: string;
  value: string;
  status: CheckStatus;
};

const BADGE: Record<CheckStatus, string> = {
  ok: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warn: "bg-amber-50 text-amber-800 border-amber-200",
  error: "bg-red-50 text-red-700 border-red-200",
};

export default function SystemCheck({
  lang = "ar",
  rows,
}: {
  lang?: Lang;
  rows: SystemRow[];
}) {
  const d = getDict(lang);
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    testStorageAction,
    {},
  );
  const badgeLabel: Record<CheckStatus, string> = {
    ok: d.sysOk,
    warn: d.sysWarn,
    error: d.sysErr,
  };

  return (
    <section id="system" className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <CheckIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{d.sysTitle}</h2>
          <p className="text-xs leading-5 text-slate-500">{d.sysDesc}</p>
        </div>
      </div>

      <ul className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/70">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-slate-800">{row.label}</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-500">{row.value}</p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${BADGE[row.status]}`}
            >
              {badgeLabel[row.status]}
            </span>
          </li>
        ))}
      </ul>

      <form action={formAction} className="mt-4">
        <input type="hidden" name="lang" value={lang} />
        <button
          type="submit"
          disabled={pending}
          className={`${btnDark} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {pending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <CheckIcon className="h-4 w-4" />
          )}
          {pending ? d.sysPinging : d.sysPingBtn}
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
            <span>{state.message ?? d.sysPingOk}</span>
          </p>
        )}
      </form>
    </section>
  );
}
