import Link from "next/link";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  Logo,
  MapPinIcon,
  WhatsAppIcon,
} from "./icons";
import { HOME_NAV } from "@/lib/home-nav";
import { waLink } from "@/lib/format";
import { cardOrderMessage } from "@/lib/order";
import { brandSocials } from "@/lib/site";
import { fmt, getDict, type Lang } from "@/lib/i18n";

/** Dark footer of the homepage: brand, navigation, contact and legal links. */
export default function SiteFooter({
  lang,
  whatsapp,
  demoUrl,
}: {
  lang: Lang;
  whatsapp: string;
  demoUrl: string;
}) {
  const d = getDict(lang);
  const year = new Date().getFullYear();
  const orderHref = whatsapp
    ? waLink(whatsapp, cardOrderMessage(lang))
    : "";
  const socials = brandSocials();
  const linkClass =
    "rounded text-sm font-semibold text-slate-400 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400";

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_0.8fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo size={38} />
              <span className="text-base font-black text-white">
                TapLink <span className="text-emerald-400">DZ</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
              {d.footerDesc}
            </p>
            {orderHref && (
              <a
                href={orderHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-500 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400/30"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {d.ctaBtn}
              </a>
            )}
            {socials.length > 0 && (
              <div className="mt-5 flex items-center gap-2">
                {socials.map((social) => {
                  const Icon =
                    social.key === "instagram"
                      ? InstagramIcon
                      : social.key === "facebook"
                        ? FacebookIcon
                        : LinkedInIcon;
                  return (
                    <a
                      key={social.key}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-emerald-400/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              {d.footerNavTitle}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {HOME_NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={linkClass}>
                    {d[item.key]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              {d.footerContactTitle}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {orderHref && (
                <li>
                  <a
                    href={orderHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {d.waContact}
                  </a>
                </li>
              )}
              <li>
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {d.footerDemo}
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm font-semibold text-slate-400">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                {d.homeFooterAddr}
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              {d.footerLegalTitle}
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/privacy" className={linkClass}>
                  {d.footerPrivacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className={linkClass}>
                  {d.footerTerms}
                </Link>
              </li>
              <li>
                <Link href="/admin" className={linkClass}>
                  {d.homeFooterAdmin}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-2.5 border-t border-white/10 pt-6 text-center text-xs font-semibold text-slate-400 sm:flex-row sm:text-start">
          <p>{fmt(d.footerRights, { year })}</p>
          <p>{d.homeFooterNote}</p>
        </div>
      </div>
    </footer>
  );
}
