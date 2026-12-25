import type { Lang } from "./i18n";

/** Prefilled WhatsApp message for a general NFC card order. */
export function cardOrderMessage(lang: Lang): string {
  return lang === "fr"
    ? "Bonjour, je souhaite commander une carte de visite NFC TapLink DZ."
    : "مرحباً، أريد طلب بطاقة عمل NFC من TapLink DZ.";
}
