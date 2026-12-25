import Link from "next/link";
import LangToggle from "./lang-toggle";
import { Logo, WhatsAppIcon } from "./icons";
import { dirOf, getDict, type Lang } from "@/lib/i18n";

export type LegalSection = { heading: string; body: string };

/** Simple legal page shell (privacy, terms) with header and contact box. */
export default function LegalPage({
  lang,
  title,
  intro,
  sections,
  contactHref,
}: {
  lang: Lang;
  title: string;
  intro: string;
  sections: LegalSection[];
  contactHref: string;
}) {
  const d = getDict(lang);
  return (
    <div
      dir={dirOf(lang)}
      lang={lang}
      className="min-h-dvh bg-[#f7f6f2] text-slate-900"
    >
      <header className="border-b border-slate-900/5 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            aria-label="TapLink DZ"
            className="flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Logo size={36} />
            <span className="text-[15px] font-black text-slate-900">
              TapLink <span className="text-emerald-700">DZ</span>
            </span>
          </Link>
          <LangToggle lang={lang} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded text-sm font-bold text-emerald-800 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <span aria-hidden="true" className="rtl:rotate-180">
            ←
          </span>
          {d.legalBack}
        </Link>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 text-base leading-8 text-slate-600">{intro}</p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-extrabold text-slate-950">
                {section.heading}
              </h2>
              <p className="mt-2 text-[15px] leading-8 text-slate-600">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        {contactHref && (
          <div className="mt-12 rounded-3xl border border-slate-900/5 bg-white p-6 shadow-sm">
            <p className="text-sm font-bold leading-7 text-slate-700">
              {d.legalContact}
            </p>
            <a
              href={contactHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {d.waContact}
            </a>
          </div>
        )}

        <p className="mt-10 text-center text-xs font-semibold text-slate-500">
          {d.homeFooterNote}
        </p>
      </main>
    </div>
  );
}
