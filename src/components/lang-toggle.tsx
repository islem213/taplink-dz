"use client";

import { LANG_COOKIE, type Lang } from "@/lib/i18n";

/** Two small buttons that save the language in a cookie and reload the page. */
export default function LangToggle({ lang }: { lang: Lang }) {
  function setLang(next: Lang) {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  const base =
    "rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1";
  const active = "bg-slate-900 text-white shadow-sm";
  const idle = "text-slate-500 hover:bg-slate-100 hover:text-slate-800";

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
      role="group"
      aria-label="Language / اللغة"
    >
      <button
        type="button"
        onClick={() => setLang("ar")}
        aria-pressed={lang === "ar"}
        className={`${base} ${lang === "ar" ? active : idle}`}
      >
        العربية
      </button>
      <button
        type="button"
        onClick={() => setLang("fr")}
        aria-pressed={lang === "fr"}
        className={`${base} ${lang === "fr" ? active : idle}`}
      >
        Français
      </button>
    </div>
  );
}
