"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions";
import type { FormState } from "@/lib/form";
import { getDict, type Lang } from "@/lib/i18n";
import { btnPrimary, inputClass, labelClass } from "./ui";

export default function LoginForm({ lang = "ar" }: { lang?: Lang }) {
  const d = getDict(lang);
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    loginAction,
    {},
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="lang" value={lang} />
      <div>
        <label htmlFor="password" className={labelClass}>
          {d.lgPassword}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className={inputClass}
          placeholder="••••••••"
        />
      </div>
      {state.error && (
        <p
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700"
        >
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${btnPrimary} w-full py-3`}>
        {pending ? d.lgPending : d.lgSubmit}
      </button>
    </form>
  );
}
