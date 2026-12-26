import { headers } from "next/headers";
import { waDigits } from "./format";

/** Public base URL of the site, without a trailing slash. */
export function siteOrigin(request: Request): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (env) return env;
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    new URL(request.url).host;
  const proto =
    request.headers.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Base URL without env: Vercel production domain, else local development.
 * Used by sitemap.xml and robots.txt.
 */
export function siteBaseUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (env) return env;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

/** Public base URL of the current request (server components and routes). */
export async function requestOrigin(): Promise<string> {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (env) return env;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

/** WhatsApp number that receives NFC card orders, or "" when not configured. */
export function contactWhatsApp(): string {
  const digits = waDigits(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "");
  return digits.length >= 9 ? digits : "";
}

const DEFAULT_DEMO_PROFILE = "https://taplink.ech7enli.com/islem";

/** Public URL of the real example profile shown in the homepage demo. */
export function demoProfileUrl(): string {
  const env = process.env.NEXT_PUBLIC_DEMO_PROFILE_URL?.trim();
  return env || DEFAULT_DEMO_PROFILE;
}

/**
 * URL loaded inside the homepage phone frame.
 * With the default profile we use the same-origin path (/islem) so the real
 * profile can be framed on the live site; an explicit URL is used as-is.
 */
export function demoProfileEmbedUrl(): string {
  const env = process.env.NEXT_PUBLIC_DEMO_PROFILE_URL?.trim();
  return env || "/islem";
}

export type BrandSocial = {
  key: "instagram" | "facebook" | "linkedin";
  label: string;
  href: string;
};

/** Optional TapLink DZ social profiles set with NEXT_PUBLIC_SOCIAL_* variables. */
export function brandSocials(): BrandSocial[] {
  const entries: [BrandSocial["key"], string, string | undefined][] = [
    ["instagram", "Instagram", process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM],
    ["facebook", "Facebook", process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK],
    ["linkedin", "LinkedIn", process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN],
  ];
  const out: BrandSocial[] = [];
  for (const [key, label, raw] of entries) {
    const value = raw?.trim();
    if (!value || !/^https?:\/\//i.test(value)) continue;
    out.push({ key, label, href: value.slice(0, 400) });
  }
  return out;
}
