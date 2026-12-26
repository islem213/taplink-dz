import type { Lang } from "./i18n";

/**
 * Homepage proof content (item 2).
 * Guarantees match the confirmed service: delivery in 2 to 4 days to all
 * wilayas, cash on delivery, and free replacement within 7 days for a faulty
 * NFC chip. No customer quotes are shown until real feedback is available.
 */
export type ProofGuarantee = {
  key: "delivery" | "payment" | "replace";
  title: Record<Lang, string>;
  text: Record<Lang, string>;
};

export const PROOF_GUARANTEES: ProofGuarantee[] = [
  {
    key: "delivery",
    title: { ar: "توصيل لكل الولايات", fr: "Livraison partout en Algérie" },
    text: {
      ar: "نرسل بطاقتك إلى جميع الولايات خلال 2 إلى 4 أيام.",
      fr: "Nous livrons votre carte dans toutes les wilayas en 2 à 4 jours.",
    },
  },
  {
    key: "payment",
    title: { ar: "الدفع عند الاستلام", fr: "Paiement à la livraison" },
    text: {
      ar: "ادفع نقداً عند استلام البطاقة.",
      fr: "Payez en espèces à la réception de la carte.",
    },
  },
  {
    key: "replace",
    title: { ar: "استبدال مجاني", fr: "Remplacement gratuit" },
    text: {
      ar: "إذا لم تعمل شريحة NFC نستبدل البطاقة مجاناً خلال 7 أيام.",
      fr: "Si la puce NFC ne fonctionne pas, nous remplaçons la carte gratuitement sous 7 jours.",
    },
  },
];

/** Accepts a full https link or a local file path such as /proof/card.jpg. */
function mediaUrl(value: string): string {
  const url = value.trim();
  if (!url || url.length > 500 || /\s/.test(url)) return "";
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  return /^https:\/\//i.test(url) ? url : "";
}

/** Optional tap demo video (mp4/webm), set with NEXT_PUBLIC_PROOF_VIDEO_URL. */
export function proofVideoUrl(): string {
  return mediaUrl(process.env.NEXT_PUBLIC_PROOF_VIDEO_URL ?? "");
}

/** Optional photos, comma separated, set with NEXT_PUBLIC_PROOF_PHOTOS. */
export function proofPhotos(): string[] {
  const raw = process.env.NEXT_PUBLIC_PROOF_PHOTOS?.trim();
  if (!raw) return [];
  const urls = raw
    .split(",")
    .map((item) => mediaUrl(item))
    .filter(Boolean);
  return [...new Set(urls)].slice(0, 3);
}
