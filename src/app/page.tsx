import type { Metadata } from "next";
import QRCode from "qrcode";
import OrderForm from "@/components/order-form";
import ProfilePhone from "@/components/profile-phone";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import {
  CheckIcon,
  ChevronDownIcon,
  ContactIcon,
  DownloadIcon,
  ExternalIcon,
  EyeIcon,
  FacebookIcon,
  GlobeIcon,
  InstagramIcon,
  LanguagesIcon,
  LinkIcon,
  LinkedInIcon,
  NfcIcon,
  PhoneIcon,
  QrIcon,
  RefreshIcon,
  ShieldIcon,
  SmartphoneIcon,
  TruckIcon,
  WalletIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { waLink } from "@/lib/format";
import { getClient } from "@/lib/clients";
import {
  fmt,
  getDict,
  APP_NAME,
  dirOf,
  type DictKey,
  type Lang,
} from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { cardOrderMessage } from "@/lib/order";
import { formatAmount, formatPrice, PRICING } from "@/lib/pricing";
import {
  PROOF_GUARANTEES,
  PROOF_QUOTES,
  proofPhotos,
  proofVideoUrl,
  type ProofGuarantee,
} from "@/lib/proof";
import {
  contactWhatsApp,
  demoProfileEmbedUrl,
  demoProfileUrl,
} from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const d = getDict(lang);
  return {
    title: d.homeMetaTitle,
    description: d.homeMetaDesc,
    alternates: { canonical: "/" },
    openGraph: {
      title: d.homeMetaTitle,
      description: d.homeMetaDesc,
      url: "/",
      siteName: APP_NAME,
      locale: lang === "fr" ? "fr_FR" : "ar_DZ",
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: d.homeOgAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: d.homeMetaTitle,
      description: d.homeMetaDesc,
      images: ["/opengraph-image"],
    },
  };
}

type IconType = typeof NfcIcon;

const BENEFITS: { icon: IconType; t: DictKey; d: DictKey }[] = [
  { icon: NfcIcon, t: "why1T", d: "why1D" },
  { icon: QrIcon, t: "why2T", d: "why2D" },
  { icon: ContactIcon, t: "why3T", d: "why3D" },
  { icon: RefreshIcon, t: "why4T", d: "why4D" },
];

const STEPS: { icon: IconType; t: DictKey; d: DictKey }[] = [
  { icon: NfcIcon, t: "how1T", d: "how1D" },
  { icon: SmartphoneIcon, t: "how2T", d: "how2D" },
  { icon: EyeIcon, t: "how3T", d: "how3D" },
];

const FEATURES: { icon: IconType; t: DictKey; d: DictKey }[] = [
  { icon: ContactIcon, t: "feat1T", d: "feat1D" },
  { icon: PhoneIcon, t: "feat2T", d: "feat2D" },
  { icon: LinkIcon, t: "feat3T", d: "feat3D" },
  { icon: GlobeIcon, t: "feat4T", d: "feat4D" },
  { icon: DownloadIcon, t: "feat5T", d: "feat5D" },
  { icon: QrIcon, t: "feat6T", d: "feat6D" },
  { icon: LanguagesIcon, t: "feat7T", d: "feat7D" },
];

const FAQS: { q: DictKey; a: DictKey }[] = [
  { q: "faq1Q", a: "faq1A" },
  { q: "faq2Q", a: "faq2A" },
  { q: "faq3Q", a: "faq3A" },
  { q: "faq4Q", a: "faq4A" },
  { q: "faq5Q", a: "faq5A" },
  { q: "faq6Q", a: "faq6A" },
  { q: "faq7Q", a: "faq7A" },
];

const PROOF_ICONS: Record<ProofGuarantee["key"], IconType> = {
  delivery: TruckIcon,
  payment: WalletIcon,
  replace: ShieldIcon,
};

/** Visual tap demo shown when no proof video or photos are set. */
function TapDemo({ lang }: { lang: Lang }) {
  const d = getDict(lang);
  return (
    <div className="relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-slate-950 to-teal-900 px-6 py-10 text-center text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:20px_20px]"
      />
      <div className="relative flex items-center justify-center gap-4">
        <div className="w-[140px] -rotate-6 rounded-xl bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-3 text-start shadow-2xl ring-1 ring-white/15 sm:w-[170px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black sm:text-xs">
              TapLink <span className="text-emerald-300">DZ</span>
            </span>
            <NfcIcon className="h-4 w-4 text-emerald-300" />
          </div>
          <div className="mt-5 h-5 w-8 rounded-sm bg-gradient-to-br from-amber-200 to-amber-400/70" />
          <p className="mt-4 text-[9px] font-bold text-emerald-200/80">
            {d.mockCardTag}
          </p>
        </div>
        <div className="relative flex h-36 w-[74px] items-end rounded-[1.3rem] border-4 border-slate-800 bg-slate-900 p-1 shadow-2xl">
          <span
            aria-hidden="true"
            className="absolute -left-5 top-6 h-12 w-12 animate-ping rounded-full bg-emerald-400/40"
          />
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-[0.95rem] bg-white/95 px-1.5">
            <span className="h-7 w-7 rounded-full bg-emerald-500/20" />
            <span className="h-1.5 w-10 rounded bg-slate-300" />
            <span className="h-1.5 w-8 rounded bg-slate-200" />
            <span className="mt-1 h-3 w-12 rounded bg-[#25D366]" />
          </div>
        </div>
      </div>
      <p className="relative mt-6 text-sm font-extrabold">{d.pfTapLabel}</p>
      <p className="relative mt-1 text-xs leading-6 text-emerald-100/80">
        {d.pfTapHint}
      </p>
    </div>
  );
}

const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3.5 text-[15px] font-extrabold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-[15px] font-extrabold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25";

export default async function HomePage() {
  const lang = await getLang();
  const d = getDict(lang);
  const dir = dirOf(lang);
  const whatsapp = contactWhatsApp();
  const hasWhatsApp = Boolean(whatsapp);
  const orderHref = hasWhatsApp
    ? waLink(whatsapp, cardOrderMessage(lang))
    : "#commander";
  const externalAttrs: { target?: "_blank"; rel?: string } = hasWhatsApp
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  const proofVideo = proofVideoUrl();
  const proofPics = proofPhotos();

  const demoUrl = demoProfileUrl();
  const demoEmbed = demoProfileEmbedUrl();
  const demoSlug =
    demoEmbed.match(/^\/+([a-z0-9-]+)\/?(?:[?#].*)?$/)?.[1] ?? "";
  const demoReady = demoSlug
    ? Boolean(await getClient(demoSlug).catch(() => null))
    : true;

  let qrSvg = "";
  try {
    qrSvg = await QRCode.toString(demoUrl, {
      type: "svg",
      margin: 0,
      color: { dark: "#0f172a", light: "#ffffff" },
    });
  } catch {
    qrSvg = "";
  }

  return (
    <div
      dir={dir}
      lang={lang}
      className="min-h-dvh bg-[#f7f6f2] text-slate-900"
    >
      <SiteHeader
        lang={lang}
        ctaHref={orderHref}
        ctaExternal={hasWhatsApp}
      />

      <main>
        {/* Hero */}
        <section id="accueil" className="relative scroll-mt-24 overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -top-40 start-1/4 h-96 w-96 rounded-full bg-emerald-300/35 blur-3xl" />
            <div className="absolute top-1/3 -end-24 h-80 w-80 rounded-full bg-teal-300/25 blur-3xl" />
            <div className="absolute -bottom-24 start-10 h-64 w-64 rounded-full bg-amber-200/40 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.06)_1px,transparent_0)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
          </div>

          <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
            <div className="grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr]">
              <div className="animate-fade-up text-start">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800">
                  <NfcIcon className="h-4 w-4" />
                  {d.heroBadge}
                </span>
                <h1 className="mt-5 text-4xl font-black leading-[1.2] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
                  <span className="block">{d.heroTitle1}</span>
                  <span className="mt-1 block bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
                    {d.heroTitle2}
                  </span>
                </h1>
                <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
                  {d.heroSub}
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <a href={orderHref} {...externalAttrs} className={BTN_PRIMARY}>
                    {hasWhatsApp && <WhatsAppIcon className="h-5 w-5" />}
                    {d.heroCta}
                  </a>
                  <a href="#demo" className={BTN_SECONDARY}>
                    <ChevronDownIcon className="h-4 w-4" />
                    {d.heroDemo}
                  </a>
                </div>
                <ul className="mt-7 flex flex-col gap-2.5 text-[13px] font-bold text-slate-700 sm:flex-row sm:flex-wrap sm:gap-x-5">
                  {[d.heroPoint1, d.heroPoint2, d.heroPoint3].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                        <CheckIcon className="h-2.5 w-2.5" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Hero visual: NFC card + phone with digital profile */}
              <div className="animate-fade-up-1 relative mx-auto flex w-full max-w-lg items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute h-64 w-64 rounded-full bg-emerald-300/35 blur-3xl sm:h-80 sm:w-80"
                />
                <div
                  aria-hidden="true"
                  className="absolute end-0 top-2 h-28 w-28 rounded-full bg-teal-300/30 blur-2xl sm:end-6 sm:h-36 sm:w-36"
                />
                <div className="relative flex scale-[0.96] items-end justify-center sm:scale-100">
                  <div
                    aria-hidden="true"
                    className="relative z-10 -me-3 mb-8 w-[116px] rotate-[-8deg] overflow-hidden rounded-xl bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-900 p-3 text-white shadow-2xl shadow-emerald-950/40 sm:-me-8 sm:mb-10 sm:w-[186px] sm:rounded-2xl sm:p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[8px] font-black tracking-wide sm:text-xs">
                        TapLink <span className="text-emerald-300">DZ</span>
                      </span>
                      <NfcIcon className="h-3.5 w-3.5 text-emerald-300 sm:h-5 sm:w-5" />
                    </div>
                    <div className="mt-4 h-4 w-6 rounded-sm bg-gradient-to-br from-amber-200 to-amber-400/70 shadow-inner sm:mt-7 sm:h-7 sm:w-10 sm:rounded-md" />
                    <div className="mt-4 flex items-end justify-between sm:mt-6">
                      <div>
                        <p className="text-[6px] font-semibold uppercase tracking-widest text-emerald-200/70 sm:text-[9px]">
                          {d.mockCardTag}
                        </p>
                        <p className="text-[8px] font-extrabold sm:text-xs">
                          Annaba · Algérie
                        </p>
                      </div>
                      <QrIcon className="h-4 w-4 text-white/70 sm:h-6 sm:w-6" />
                    </div>
                    <div className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-white/10 blur-2xl sm:h-28 sm:w-28" />
                  </div>
                  <ProfilePhone lang={lang} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section id="pourquoi" className="scroll-mt-24 pb-16 pt-4 sm:pb-24 sm:pt-8">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-[2.1rem]">
                {d.whyTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                {d.whySub}
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.t}
                    className="rounded-3xl border border-slate-900/5 bg-white p-6 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.35)]"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-slate-950">
                      {d[benefit.t]}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      {d[benefit.d]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="comment-ca-marche"
          className="scroll-mt-16 bg-slate-950 py-16 text-white sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-[2.1rem]">
                {d.howTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
                {d.howSub}
              </p>
            </div>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.t}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-black text-white/25">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-base font-extrabold text-white">
                      {d[step.t]}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-400">
                      {d[step.d]}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Live demo of the real example profile */}
        <section
          id="demo"
          className="scroll-mt-20 border-b border-slate-900/5 bg-white py-16 sm:py-24"
        >
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:gap-16">
            <div className="max-w-xl text-start">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                </span>
                {d.demoEyebrow}
              </span>
              <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-[2.1rem]">
                {d.demoTitle}
              </h2>
              <p className="mt-4 text-sm leading-8 text-slate-600 sm:text-base">
                {d.demoText}
              </p>
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BTN_PRIMARY} mt-7`}
              >
                <ExternalIcon className="h-4 w-4" />
                {d.demoBtn}
              </a>
              <p className="mt-3 text-xs font-semibold text-slate-500">
                {d.demoNote}
              </p>
            </div>

            <div className="mx-auto w-full max-w-[330px]">
              <div className="rounded-[2.7rem] border-[8px] border-slate-900 bg-slate-900 p-1 shadow-[0_40px_90px_-35px_rgba(6,78,59,0.55)]">
                <div className="relative aspect-[9/19] overflow-hidden rounded-[2.05rem] bg-[#f6f5f0]">
                  {demoReady ? (
                    <iframe
                      src={demoEmbed}
                      title={d.demoFrameTitle}
                      loading="lazy"
                      className="h-full w-full"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-emerald-50 to-white px-6 text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-900/20">
                        <NfcIcon className="h-7 w-7" />
                      </span>
                      <p className="text-sm font-extrabold leading-6 text-slate-900">
                        {d.demoFrameTitle}
                      </p>
                      <a
                        href={demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
                      >
                        <ExternalIcon className="h-3.5 w-3.5" />
                        {d.demoBtn}
                      </a>
                      <p
                        dir="ltr"
                        className="text-[10px] font-semibold text-slate-400"
                      >
                        {demoUrl.replace(/^https?:\/\//, "")}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Proof: media, local quotes and guarantees */}
        <section
          id="preuves"
          className="scroll-mt-24 border-t border-slate-900/5 bg-[#f7f6f2] py-16 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-[2.1rem]">
                {d.pfTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                {d.pfSub}
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="rounded-3xl border border-slate-900/5 bg-white p-4 shadow-[0_25px_60px_-40px_rgba(15,23,42,0.5)] sm:p-5">
                {proofVideo ? (
                  <>
                    <h3 className="mb-3 text-sm font-extrabold text-slate-900">
                      {d.pfVideoTitle}
                    </h3>
                    <video
                      src={proofVideo}
                      poster={proofPics[0]}
                      controls
                      playsInline
                      preload="metadata"
                      className="aspect-[4/5] w-full rounded-2xl bg-slate-950 object-cover"
                    />
                  </>
                ) : proofPics.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {proofPics.map((photo, index) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={photo}
                        src={photo}
                        alt={`${d.pfTitle} ${index + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="aspect-square w-full rounded-2xl object-cover"
                      />
                    ))}
                  </div>
                ) : (
                  <TapDemo lang={lang} />
                )}
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  {d.pfQuotesTitle}
                </h3>
                <div className="mt-3 space-y-3">
                  {PROOF_QUOTES.map((quote) => (
                    <blockquote
                      key={quote.name}
                      className="rounded-2xl border border-slate-900/5 bg-white p-5 shadow-sm"
                    >
                      <p className="text-sm leading-7 text-slate-700">
                        “{quote.text[lang]}”
                      </p>
                      <footer className="mt-3 text-xs font-extrabold text-slate-900">
                        {quote.name}{" "}
                        <span className="font-semibold text-slate-500">
                          · {quote.city}
                        </span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {PROOF_GUARANTEES.map((item) => {
                const Icon = PROOF_ICONS[item.key];
                return (
                  <div
                    key={item.key}
                    className="rounded-3xl border border-slate-900/5 bg-white p-5 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.35)]"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 text-[15px] font-extrabold text-slate-950">
                      {item.title[lang]}
                    </h3>
                    <p className="mt-1.5 text-sm leading-7 text-slate-600">
                      {item.text[lang]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features showcase */}
        <section
          id="fonctionnalites"
          className="scroll-mt-24 bg-[#f7f6f2] py-16 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-[2.1rem]">
                {d.featTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                {d.featSub}
              </p>
            </div>

            <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              {/* UI mockups based on the real profile page */}
              <div aria-hidden="true" className="order-2 lg:order-1">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="col-span-2 rounded-3xl border border-slate-900/5 bg-white p-4 shadow-[0_25px_60px_-40px_rgba(15,23,42,0.5)] sm:p-5">
                    <div className="overflow-hidden rounded-2xl border border-slate-100">
                      <div className="relative h-16 overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 sm:h-20">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.25)_1px,transparent_0)] [background-size:12px_12px]" />
                      </div>
                      <div className="px-4 pb-4">
                        <div className="-mt-7 flex justify-center">
                          <div className="rounded-full bg-gradient-to-br from-emerald-300 to-teal-600 p-[2.5px]">
                            <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-emerald-50 text-emerald-700">
                              <ContactIcon className="h-6 w-6" />
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-center text-sm font-black text-slate-900">
                          {d.mockName}
                        </p>
                        <p className="text-center text-[11px] font-extrabold text-emerald-700">
                          {d.mockJob}
                        </p>
                        <div className="mt-3 space-y-1.5">
                          <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-[11px] font-extrabold text-white">
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            {d.waContact}
                          </div>
                          <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#065f46] px-3 py-2 text-[11px] font-extrabold text-white">
                            <PhoneIcon className="h-3.5 w-3.5" />
                            {d.callPhone}
                          </div>
                          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-[11px] font-extrabold text-slate-800">
                            <ContactIcon className="h-3.5 w-3.5 text-emerald-700" />
                            {d.saveContact}
                            <span className="rounded bg-slate-100 px-1 py-0.5 text-[8px] font-bold text-slate-500">
                              vCard
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-900/5 bg-white p-4 shadow-sm">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {d.mockSocialLabel}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0A66C2]">
                        <LinkedInIcon className="h-4 w-4" />
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#1877F2]">
                        <FacebookIcon className="h-4 w-4" />
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#ee2a7b]">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-900/5 bg-white p-4 text-center shadow-sm">
                    {qrSvg ? (
                      <div
                        className="h-20 w-20 [&>svg]:h-full [&>svg]:w-full"
                        dangerouslySetInnerHTML={{ __html: qrSvg }}
                      />
                    ) : (
                      <QrIcon className="h-12 w-12 text-slate-800" />
                    )}
                    <p className="mt-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      QR Code
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-900/5 bg-white p-4 shadow-sm">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-emerald-100 px-3 py-2 text-[11px] font-extrabold text-slate-800">
                        <span>{d.mockPortfolio}</span>
                        <LinkIcon className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-emerald-100 px-3 py-2 text-[11px] font-extrabold text-slate-800">
                        <span>{d.mockWebsite}</span>
                        <LinkIcon className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center rounded-2xl border border-slate-900/5 bg-white p-4 shadow-sm">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {d.mockLangLabel}
                    </p>
                    <div className="mt-3 inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                      <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-extrabold text-white">
                        العربية
                      </span>
                      <span className="rounded-lg px-2.5 py-1 text-[10px] font-extrabold text-slate-500">
                        Français
                      </span>
                    </div>
                    <LanguagesIcon className="mt-3 h-4 w-4 text-emerald-700" />
                  </div>
                </div>
              </div>

              <ul className="order-1 space-y-5 lg:order-2">
                {FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <li key={feature.t} className="flex gap-4">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-[15px] font-extrabold text-slate-950">
                          {d[feature.t]}
                        </h3>
                        <p className="mt-1 text-sm leading-7 text-slate-600">
                          {d[feature.d]}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="tarifs"
          className="scroll-mt-24 border-y border-slate-900/5 bg-white py-16 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-[2.1rem]">
                {d.priceTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                {d.priceSub}
              </p>
            </div>

            <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
              {PRICING.map((plan) => {
                const featured = Boolean(plan.featured);
                const price = formatPrice(plan.price);
                const planHref = hasWhatsApp
                  ? waLink(
                      whatsapp,
                      fmt(d.priceWaMsg, { plan: plan.name, price }),
                    )
                  : "#commander";
                const lines = [
                  plan.cards === 1
                    ? d.priceCardsOne
                    : fmt(d.priceCardsMany, { n: plan.cards }),
                  ...plan.features.map((key) => d[key]),
                ];
                return (
                  <article
                    key={plan.id}
                    className={`relative flex flex-col rounded-[28px] p-6 sm:p-7 ${
                      featured
                        ? "bg-slate-950 text-white shadow-[0_35px_70px_-35px_rgba(2,44,34,0.8)] ring-1 ring-slate-900"
                        : "border border-slate-900/10 bg-[#fbfbf9] text-slate-900 shadow-sm"
                    }`}
                  >
                    {featured && (
                      <span className="absolute -top-3 start-6 rounded-full bg-emerald-400 px-3 py-1 text-[11px] font-extrabold text-slate-950">
                        {d.priceRecommended}
                      </span>
                    )}
                    <h3
                      className={`text-lg font-black ${
                        featured ? "text-white" : "text-slate-950"
                      }`}
                    >
                      {plan.name}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm leading-6 ${
                        featured ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {d[plan.desc]}
                    </p>
                    <p className="mt-5">
                      <span
                        dir="ltr"
                        className="inline-flex items-baseline gap-1.5"
                      >
                        <span
                          className={`text-4xl font-black tracking-tight ${
                            featured ? "text-white" : "text-slate-950"
                          }`}
                        >
                          {formatAmount(plan.price)}
                        </span>
                        <span
                          className={`text-sm font-extrabold ${
                            featured ? "text-slate-300" : "text-slate-500"
                          }`}
                        >
                          DA
                        </span>
                      </span>
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm">
                      {lines.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                              featured
                                ? "bg-emerald-400/20 text-emerald-300"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            <CheckIcon className="h-2.5 w-2.5" />
                          </span>
                          <span
                            className={
                              featured ? "text-slate-200" : "text-slate-700"
                            }
                          >
                            {line}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-7">
                      <a
                        href={planHref}
                        {...externalAttrs}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold transition focus:outline-none focus-visible:ring-4 ${
                          featured
                            ? "bg-white text-slate-950 hover:bg-emerald-50 focus-visible:ring-emerald-400/40"
                            : "bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-500/30"
                        }`}
                      >
                        {hasWhatsApp && <WhatsAppIcon className="h-4 w-4" />}
                        {d.priceCta}
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-6 text-slate-500 sm:text-sm">
              {d.priceNote}
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 bg-[#f7f6f2] py-16 sm:py-24">
          <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-[2.1rem]">
                {d.faqTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                {d.faqSub}
              </p>
            </div>
            <div className="mt-10 space-y-3">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-slate-900/5 bg-white shadow-[0_14px_40px_-32px_rgba(15,23,42,0.45)] open:border-emerald-200"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-start text-[15px] font-extrabold text-slate-950 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 [&::-webkit-details-marker]:hidden sm:px-6">
                    <span>{d[item.q]}</span>
                    <ChevronDownIcon className="h-4 w-4 shrink-0 text-emerald-700 transition group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-7 text-slate-600 sm:px-6 sm:pb-6">
                    {d[item.a]}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section id="commander" className="scroll-mt-24 pb-16 sm:pb-24">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 px-6 py-10 text-white shadow-2xl shadow-emerald-950/30 sm:rounded-[36px] sm:px-10 sm:py-12 lg:px-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                <div className="absolute -top-20 end-0 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
                <div className="absolute -bottom-24 start-1/4 h-64 w-64 rounded-full bg-teal-300/15 blur-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:22px_22px]" />
              </div>
              <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_0.85fr]">
                <div className="text-start">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
                    <NfcIcon className="h-6 w-6" />
                  </span>
                  <h2 className="mt-5 text-2xl font-black leading-tight tracking-tight sm:text-3xl lg:text-[2.2rem]">
                    {d.ctaTitle}
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-8 text-emerald-50 sm:text-base">
                    {d.ctaSub}
                  </p>
                  <div className="mt-7">
                    <a
                      href={orderHref}
                      {...externalAttrs}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-[15px] font-extrabold text-emerald-900 shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
                    >
                      {hasWhatsApp && <WhatsAppIcon className="h-5 w-5" />}
                      {d.ctaBtn}
                    </a>
                  </div>
                  <p className="mt-4 text-xs font-semibold text-emerald-100/80">
                    {d.ctaNote}
                  </p>
                </div>
                <div className="w-full max-w-md justify-self-start lg:justify-self-end">
                  <OrderForm lang={lang} whatsapp={whatsapp} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} whatsapp={whatsapp} demoUrl={demoUrl} />
    </div>
  );
}
