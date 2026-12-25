import type { Lang } from "./i18n";

/** Remove every non-digit character and drop a leading 00 / + prefix. */
export function waDigits(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  return digits.slice(0, 20);
}

export function waLink(number: string, text?: string): string {
  const base = `https://wa.me/${waDigits(number)}`;
  const message = text?.trim();
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Keep a leading + and digits only. */
export function normalizePhone(value: string): string {
  const cleaned = value.replace(/[^\d+]/g, "");
  const hasPlus = cleaned.startsWith("+");
  return (hasPlus ? "+" : "") + cleaned.replace(/\+/g, "").slice(0, 20);
}

export function telLink(value: string): string {
  return `tel:${normalizePhone(value)}`;
}

const DOMAIN_END =
  /\.(com|net|org|io|co|me|ly|app|link|bio|info|site|online|store|dev|ai|sa|ae|eg|jo|ma|dz|tn|kw|qa|bh|om|iq|lb|sy|ps|ye|sd|mr|fr|eu)(\/|$)/i;

/** Accepts a full URL, a domain, or a username / handle. */
export function normalizeSocial(raw: string, base: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value.slice(0, 400);
  if (/^javascript:/i.test(value)) return "";
  const hasSlash = value.includes("/");
  const firstPart = value.split("/")[0];
  if ((hasSlash && firstPart.includes(".")) || DOMAIN_END.test(value)) {
    return ("https://" + value).slice(0, 400);
  }
  const handle = value.replace(/^@+/, "").replace(/^\/+/, "");
  if (!handle) return "";
  return `${base}/${handle}`.slice(0, 400);
}

/**
 * Safe URL for a custom button. Accepts http(s), mailto and tel links,
 * and bare domains ("example.com" -> "https://example.com").
 */
export function normalizeCustomUrl(raw: string): string {
  const value = raw.trim();
  if (!value || /\s/.test(value)) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value.slice(0, 400);
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return "";
  if (!value.includes(".")) return "";
  return ("https://" + value).slice(0, 400);
}

export function mapsEmbed(query: string, lang: Lang = "ar"): string {
  const hl = lang === "fr" ? "fr" : "ar";
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&hl=${hl}&output=embed`;
}

export function mapsLink(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Formats an ISO date in Algeria time (GMT+1) with Latin digits. */
export function formatDateTime(iso: string, lang: Lang = "ar"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const locale = lang === "fr" ? "fr-FR" : "ar-u-nu-latn";
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Algiers",
  }).format(date);
}
