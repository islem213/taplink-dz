import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getClient } from "@/lib/clients";
import { resolveRedirect } from "@/lib/redirects";
import { mapsEmbed, mapsLink, telLink, waLink } from "@/lib/format";
import { dirOf, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { requestOrigin } from "@/lib/site";
import { paletteOf } from "@/lib/theme";
import LangToggle from "@/components/lang-toggle";
import LazyMap from "@/components/lazy-map";
import PageViewTracker from "@/components/page-view-tracker";
import ShareActions from "@/components/share-actions";
import TrackedLink from "@/components/tracked-link";
import {
  ContactIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  LinkIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [client, lang] = await Promise.all([getClient(slug), getLang()]);
  const d = getDict(lang);
  if (!client) return { title: d.pageMissing };
  const title = `${client.name}${client.jobTitle ? " — " + client.jobTitle : ""}`;
  const description = client.bio || `${client.name} — ${client.jobTitle}`;
  const ogImage = `/api/og/${client.slug}`;
  return {
    title,
    description,
    alternates: { canonical: `/${client.slug}` },
    robots: client.noindex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      type: "profile",
      url: `/${client.slug}`,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

type Social = {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
  hover: string;
};

function absoluteUrl(value: string, origin: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return origin + (value.startsWith("/") ? value : "/" + value);
}

export default async function ClientLandingPage({ params }: Props) {
  const { slug } = await params;
  const [client, lang] = await Promise.all([getClient(slug), getLang()]);
  if (!client) {
    // A renamed page keeps old printed links and QR codes working.
    const target = await resolveRedirect(slug).catch(() => null);
    if (target && (await getClient(target))) redirect("/" + target);
    notFound();
  }
  const d = getDict(lang);
  const dir = dirOf(lang);
  const palette = paletteOf(client.theme);
  const origin = await requestOrigin();

  const socials: Social[] = [];
  if (client.linkedin) {
    socials.push({
      key: "linkedin",
      label: "LinkedIn",
      href: client.linkedin,
      icon: <LinkedInIcon className="h-5 w-5" />,
      hover: "hover:border-transparent hover:bg-[#0A66C2] hover:text-white",
    });
  }
  if (client.facebook) {
    socials.push({
      key: "facebook",
      label: "Facebook",
      href: client.facebook,
      icon: <FacebookIcon className="h-5 w-5" />,
      hover: "hover:border-transparent hover:bg-[#1877F2] hover:text-white",
    });
  }
  if (client.instagram) {
    socials.push({
      key: "instagram",
      label: "Instagram",
      href: client.instagram,
      icon: <InstagramIcon className="h-5 w-5" />,
      hover:
        "hover:border-transparent hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] hover:text-white",
    });
  }

  const waMessage = client.waMessage || d.waDefaultMsg;
  const pageUrl = `${origin}/${client.slug}`;
  const sameAs = [client.linkedin, client.facebook, client.instagram].filter(
    Boolean,
  );
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    mainEntity: {
      "@type": "Person",
      name: client.name,
      url: pageUrl,
      ...(client.jobTitle ? { jobTitle: client.jobTitle } : {}),
      ...(client.bio ? { description: client.bio } : {}),
      ...(client.avatarUrl
        ? { image: absoluteUrl(client.avatarUrl, origin) }
        : {}),
      ...(client.phone ? { telephone: client.phone } : {}),
      ...(client.location
        ? { homeLocation: { "@type": "Place", name: client.location } }
        : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  };
  const jsonLd = JSON.stringify(structuredData).replace(/</g, "\\u003c");

  return (
    <main
      dir={dir}
      lang={lang}
      className="relative min-h-dvh overflow-hidden bg-[#f6f5f0] px-4 py-6 sm:py-12"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <PageViewTracker slug={client.slug} />

      {/* Decorative background in the page theme color */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -right-24 -top-32 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{ backgroundColor: palette.from }}
        />
        <div
          className="absolute -left-24 top-1/3 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: palette.to }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.06)_1px,transparent_0)] [background-size:22px_22px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[460px]">
        <div className="mb-3 flex justify-end">
          <LangToggle lang={lang} />
        </div>

        <article className="animate-fade-up overflow-hidden rounded-[32px] border border-white/80 bg-white/85 shadow-[0_30px_80px_-30px_rgba(13,110,99,0.35)] backdrop-blur-xl">
          {/* Cover: uploaded image or theme gradient. Fixed height keeps the space reserved. */}
          <div className="relative h-28 overflow-hidden">
            {client.coverUrl ? (
              <>
                <Image
                  src={client.coverUrl}
                  alt=""
                  fill
                  sizes="(max-width: 520px) 100vw, 460px"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 opacity-35"
                  style={{
                    background: `linear-gradient(135deg, ${palette.from}, ${palette.to})`,
                  }}
                />
              </>
            ) : (
              <>
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, ${palette.from}, ${palette.to})`,
                  }}
                />
                <div className="absolute -left-8 -top-10 h-36 w-36 rounded-full bg-white/15 blur-xl" />
                <div className="absolute -bottom-14 right-10 h-32 w-32 rounded-full bg-white/10 blur-lg" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.22)_1px,transparent_0)] [background-size:16px_16px]" />
              </>
            )}
          </div>

          <div className="px-6 pb-8 sm:px-8">
            {/* Avatar */}
            <div className="relative -mt-14 flex justify-center">
              <div
                className="rounded-full p-[3px] shadow-xl shadow-slate-900/10"
                style={{
                  background: `linear-gradient(135deg, ${palette.ring}, ${palette.to})`,
                }}
              >
                <div className="rounded-full bg-white p-1">
                  {client.avatarUrl ? (
                    <Image
                      src={client.avatarUrl}
                      alt={client.name}
                      width={112}
                      height={112}
                      sizes="112px"
                      className="h-28 w-28 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-28 w-28 items-center justify-center rounded-full text-4xl font-extrabold"
                      style={{ backgroundColor: palette.soft, color: palette.text }}
                    >
                      {client.name.trim().charAt(0)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bio and share */}
            <div className="mt-5 text-center">
              <h1 className="text-[26px] font-extrabold leading-tight text-slate-900">
                {client.name}
              </h1>
              {client.jobTitle && (
                <p
                  className="mt-1.5 text-[15px] font-bold"
                  style={{ color: palette.text }}
                >
                  {client.jobTitle}
                </p>
              )}
              {client.bio && (
                <p
                  dir="auto"
                  className="mx-auto mt-4 max-w-sm whitespace-pre-line text-[15px] leading-8 text-slate-600"
                >
                  {client.bio}
                </p>
              )}
            </div>

            <ShareActions slug={client.slug} title={client.name} lang={lang} />

            {/* Social links */}
            {socials.length > 0 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                {socials.map((social) => (
                  <TrackedLink
                    key={social.key}
                    slug={client.slug}
                    track={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-slate-600 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${social.hover}`}
                  >
                    {social.icon}
                  </TrackedLink>
                ))}
              </div>
            )}

            {/* Primary actions */}
            <div className="mt-7 space-y-3">
              {client.whatsapp && (
                <TrackedLink
                  slug={client.slug}
                  track="whatsapp"
                  href={waLink(client.whatsapp, waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#25D366] px-5 py-4 text-[15px] font-extrabold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-[#1eb85a] active:scale-[0.99]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  {d.waContact}
                </TrackedLink>
              )}

              {client.phone && (
                <TrackedLink
                  slug={client.slug}
                  track="phone"
                  href={telLink(client.phone)}
                  style={{ backgroundColor: palette.dark }}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-4 text-[15px] font-extrabold text-white shadow-lg shadow-slate-900/15 transition hover:opacity-95 active:scale-[0.99]"
                >
                  <PhoneIcon className="h-5 w-5" />
                  {d.callPhone}
                </TrackedLink>
              )}

              {/* Custom buttons */}
              {client.links.map((link, index) => (
                <TrackedLink
                  key={`${link.label}-${index}`}
                  slug={client.slug}
                  track={`link:${index}`}
                  href={link.url}
                  target={link.url.startsWith("http") ? "_blank" : undefined}
                  rel={link.url.startsWith("http") ? "noopener noreferrer" : undefined}
                  style={{ borderColor: palette.border }}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 bg-white px-5 py-4 text-[15px] font-extrabold text-slate-800 shadow-sm transition hover:shadow-md active:scale-[0.99]"
                >
                  <span className="min-w-0 truncate">{link.label}</span>
                  <LinkIcon
                    className="h-5 w-5 shrink-0"
                    style={{ color: palette.text }}
                  />
                </TrackedLink>
              ))}

              <TrackedLink
                slug={client.slug}
                track="vcard"
                href={`/api/vcard/${client.slug}`}
                download={`${client.slug}.vcf`}
                style={{ borderColor: palette.border }}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border bg-white px-5 py-4 text-[15px] font-extrabold text-slate-800 shadow-sm transition hover:bg-slate-50 active:scale-[0.99]"
              >
                <ContactIcon className="h-5 w-5" style={{ color: palette.text }} />
                {d.saveContact}
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                  vCard
                </span>
              </TrackedLink>
            </div>

            {/* Location: the map loads only after a tap. */}
            {client.location && (
              <div className="mt-7">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                    <MapPinIcon
                      className="h-4 w-4"
                      style={{ color: palette.text }}
                    />
                    {d.locationLabel}
                  </span>
                  <TrackedLink
                    slug={client.slug}
                    track="location"
                    href={mapsLink(client.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: palette.text }}
                    className="text-xs font-bold hover:underline"
                  >
                    {d.openMaps}
                  </TrackedLink>
                </div>
                <LazyMap
                  src={mapsEmbed(client.location, lang)}
                  title={d.mapTitle}
                  showLabel={d.llMapShow}
                />
                <p
                  dir="auto"
                  className="mt-2 text-center text-xs leading-5 text-slate-500"
                >
                  {client.location}
                </p>
              </div>
            )}
          </div>
        </article>

        <p className="mt-5 text-center text-[11px] font-semibold tracking-wide text-slate-400">
          {d.footerText}
        </p>
      </div>
    </main>
  );
}
