"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LangToggle from "./lang-toggle";
import { CloseIcon, Logo, MenuIcon, WhatsAppIcon } from "./icons";
import { HOME_NAV } from "@/lib/home-nav";
import { getDict, type Lang } from "@/lib/i18n";

/** Sticky homepage navigation with a mobile hamburger menu. */
export default function SiteHeader({
  lang,
  ctaHref,
  ctaExternal,
}: {
  lang: Lang;
  ctaHref: string;
  ctaExternal: boolean;
}) {
  const d = getDict(lang);
  const [open, setOpen] = useState(false);
  const ctaAttrs: { target?: "_blank"; rel?: string } = ctaExternal
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ctaClass =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm shadow-emerald-900/20 transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30";
  const linkClass =
    "rounded-lg px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-900/5 bg-[#f7f6f2]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="TapLink DZ"
          className="flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <Logo size={38} />
          <span className="leading-tight">
            <span className="block text-[15px] font-black tracking-tight text-slate-900">
              TapLink <span className="text-emerald-700">DZ</span>
            </span>
            <span className="hidden text-[10px] font-semibold text-slate-500 sm:block">
              {d.appTagline}
            </span>
          </span>
        </Link>

        <nav aria-label={d.navLabel} className="hidden items-center gap-0.5 lg:flex">
          {HOME_NAV.map((item) => (
            <a key={item.href} href={item.href} className={linkClass}>
              {d[item.key]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LangToggle lang={lang} />
          </div>
          <div className="hidden md:block">
            <a href={ctaHref} {...ctaAttrs} className={ctaClass}>
              {ctaExternal && <WhatsAppIcon className="h-4 w-4" />}
              {d.navOrder}
            </a>
          </div>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="home-mobile-menu"
            aria-label={open ? d.navClose : d.navOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 lg:hidden"
          >
            {open ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="home-mobile-menu"
          className="border-t border-slate-900/5 bg-[#f7f6f2]/95 px-4 pb-5 pt-3 backdrop-blur-xl sm:px-6 lg:hidden"
        >
          <nav aria-label={d.navLabel} className="flex flex-col">
            {HOME_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-[15px] font-bold text-slate-700 transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                {d[item.key]}
              </a>
            ))}
          </nav>
          <div className="mt-3 border-t border-slate-900/5 pt-4 sm:hidden">
            <LangToggle lang={lang} />
          </div>
          <div className="mt-4 md:hidden">
            <a
              href={ctaHref}
              {...ctaAttrs}
              onClick={() => setOpen(false)}
              className={`${ctaClass} w-full`}
            >
              {ctaExternal && <WhatsAppIcon className="h-4 w-4" />}
              {d.navOrder}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
