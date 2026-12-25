import Link from "next/link";
import type { Metadata } from "next";
import LangToggle from "@/components/lang-toggle";
import {
  ChartIcon,
  ContactIcon,
  Logo,
  MapPinIcon,
  NfcIcon,
  PhotoIcon,
  QrIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { btnPrimary } from "@/components/ui";
import { waLink } from "@/lib/format";
import { APP_NAME, dirOf, getDict, type DictKey, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { contactWhatsApp } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const d = getDict(lang);
  return { title: d.homeMetaTitle, description: d.homeMetaDesc };
}

const STEPS: { t: DictKey; d: DictKey }[] = [
  { t: "homeStep1T", d: "homeStep1D" },
  { t: "homeStep2T", d: "homeStep2D" },
  { t: "homeStep3T", d: "homeStep3D" },
];

const FEATURES = [
  { icon: ContactIcon, t: "homeF1T", d: "homeF1D" },
  { icon: WhatsAppIcon, t: "homeF2T", d: "homeF2D" },
  { icon: MapPinIcon, t: "homeF3T", d: "homeF3D" },
  { icon: PhotoIcon, t: "homeF4T", d: "homeF4D" },
  { icon: QrIcon, t: "homeF5T", d: "homeF5D" },
  { icon: ChartIcon, t: "homeF6T", d: "homeF6D" },
] as const satisfies readonly { icon: unknown; t: DictKey; d: DictKey }[];

function orderMessage(lang: Lang): string {
  return lang === "fr"
    ? "Bonjour, je souhaite commander une carte de visite NFC TapLink DZ."
    : "مرحباً، أريد طلب بطاقة عمل NFC من TapLink DZ.";
}

export default async function HomePage() {
  const lang = await getLang();
  const d = getDict(lang);
  const dir = dirOf(lang);
  const orderHref = waLink(contactWhatsApp(), orderMessage(lang));

  return (
    <main
      dir={dir}
      lang={lang}
      className="relative min-h-dvh overflow-hidden bg-[#f6f5f0]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-teal-300/30 blur-3xl" />
        <div className="absolute -bottom-32 right-1/3 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.05)_1px,transparent_0)] [background-size:22px_22px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div className="leading-tight">
              <span className="block text-base font-black text-slate-900">
                {APP_NAME}
              </span>
              <span className="block text-[11px] font-semibold text-slate-500">
                {d.appTagline}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle lang={lang} />
          </div>
        </header>

        {/* Hero */}
        <section className="mt-12 grid items-center gap-12 lg:mt-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-fade-up text-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-extrabold text-emerald-800">
              <NfcIcon className="h-4 w-4" />
              {d.homeHeroBadge}
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.25] text-slate-900 sm:text-5xl sm:leading-[1.2]">
              {d.homeHeroT1}
              <br />
              <span className="bg-gradient-to-l from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                {d.homeHeroT2}
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              {d.homeHeroText}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={orderHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btnPrimary} px-6 py-3.5 text-[15px]`}
              >
                <WhatsAppIcon className="h-5 w-5" />
                {d.homeCtaNfc}
              </a>
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {d.homeTrust}
            </p>
          </div>

          {/* NFC visual */}
          <div className="animate-fade-up-1 relative mx-auto flex w-full max-w-md items-center justify-center">
            <div className="absolute h-72 w-72 rounded-full bg-emerald-300/40 blur-3xl" />
            <div className="relative flex items-center gap-[-10px]">
              {/* NFC card */}
              <div className="relative z-10 aspect-[1.586/1] w-60 rotate-[-8deg] overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-emerald-900 to-teal-800 p-5 text-white shadow-2xl shadow-emerald-900/30 sm:w-64">
                <div className="flex items-start justify-between">
                  <span className="text-sm font-black tracking-wide">
                    TapLink <span className="text-emerald-300">DZ</span>
                  </span>
                  <NfcIcon className="h-6 w-6 text-emerald-300" />
                </div>
                <div className="mt-8 h-7 w-10 rounded-md bg-gradient-to-br from-amber-200 to-amber-400/70 shadow-inner" />
                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-200/70">
                      NFC Business Card
                    </p>
                    <p className="text-sm font-extrabold">Annaba · Algérie</p>
                  </div>
                  <QrIcon className="h-7 w-7 text-white/70" />
                </div>
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              </div>
              {/* Phone mock */}
              <div className="-ms-8 z-20 w-40 rotate-[6deg] rounded-[1.8rem] border-[6px] border-slate-900 bg-white shadow-2xl sm:w-44">
                <div className="rounded-[1.3rem] bg-gradient-to-b from-emerald-500 to-teal-600 px-3 pb-4 pt-3">
                  <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/60" />
                  <div className="mx-auto h-14 w-14 rounded-full border-4 border-white/80 bg-white/30" />
                  <div className="mx-auto mt-2 h-2.5 w-20 rounded-full bg-white/90" />
                  <div className="mx-auto mt-1.5 h-2 w-14 rounded-full bg-white/50" />
                </div>
                <div className="space-y-2 px-3 py-3">
                  <div className="h-6 rounded-lg bg-[#25D366]" />
                  <div className="h-6 rounded-lg bg-slate-900" />
                  <div className="h-6 rounded-lg border border-slate-200 bg-slate-50" />
                </div>
                <div className="pb-3 text-center text-[9px] font-bold text-slate-400">
                  {APP_NAME}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mt-20">
          <h2 className="text-center text-2xl font-black text-slate-900 sm:text-3xl">
            {d.homeHowTitle}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div
                key={step.t}
                className="relative rounded-3xl border border-white/80 bg-white/80 p-6 shadow-sm backdrop-blur"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-base font-black text-white shadow-md shadow-emerald-600/25">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                  {d[step.t]}
                </h3>
                <p className="mt-1.5 text-sm leading-7 text-slate-600">
                  {d[step.d]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="mt-20">
          <h2 className="text-center text-2xl font-black text-slate-900 sm:text-3xl">
            {d.homeFeatTitle}
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.t}
                  className="rounded-3xl border border-white/80 bg-white/80 p-5 shadow-sm backdrop-blur"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-extrabold text-slate-900">
                    {d[feature.t]}
                  </h3>
                  <p className="mt-1 text-sm leading-7 text-slate-600">
                    {d[feature.d]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Order CTA */}
        <section className="mt-20 overflow-hidden rounded-[32px] bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 px-6 py-10 text-center text-white shadow-2xl shadow-emerald-900/20 sm:px-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <NfcIcon className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-2xl font-black sm:text-3xl">
            {d.homeOrderTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-8 text-emerald-50 sm:text-base">
            {d.homeOrderText}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={orderHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-[15px] font-extrabold text-emerald-800 shadow-lg transition hover:bg-emerald-50"
            >
              <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
              {d.homeOrderBtn}
            </a>
          </div>
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-6 text-center text-xs font-semibold text-slate-500 sm:flex-row sm:text-start">
          <span>{d.homeFooterNote}</span>
          <span className="inline-flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="h-3.5 w-3.5 text-emerald-600" />
              {d.homeFooterAddr}
            </span>
            <Link
              href="/admin"
              className="text-[11px] font-semibold text-slate-400 underline-offset-2 transition hover:text-slate-600 hover:underline"
            >
              {d.homeFooterAdmin}
            </Link>
          </span>
        </footer>
      </div>
    </main>
  );
}
