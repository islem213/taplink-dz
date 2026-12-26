import type { Lang } from "./i18n";

/**
 * Homepage proof content (item 2).
 * Edit guarantees and quotes below to match your real service.
 * The example quotes are placeholders: replace them with real customer words.
 */
export type ProofGuarantee = {
  key: "delivery" | "payment" | "replace";
  title: Record<Lang, string>;
  text: Record<Lang, string>;
};

export type ProofQuote = {
  name: string;
  city: string;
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
      ar: "ادفع نقداً عند وصول البطاقة إليك، أو عبر حساب CCP.",
      fr: "Payez en espèces à la réception de la carte, ou par CCP.",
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

/** Example quotes: replace with real customer feedback. */
export const PROOF_QUOTES: ProofQuote[] = [
  {
    name: "سمير ب.",
    city: "عنابة",
    text: {
      ar: "طلبت بطاقة لمحلي، والزوار يمسحون الرمز ويراسلونني على واتساب مباشرة.",
      fr: "J'ai commandé une carte pour ma boutique : les visiteurs scannent le code et m'écrivent directement sur WhatsApp.",
    },
  },
  {
    name: "أمينة ك.",
    city: "قسنطينة",
    text: {
      ar: "صرت أعطي البطاقة بدل الورق، والناس يحفظون رقمي في ثانية.",
      fr: "Je donne la carte au lieu du papier, et les gens enregistrent mon numéro en une seconde.",
    },
  },
  {
    name: "ياسين م.",
    city: "الجزائر العاصمة",
    text: {
      ar: "الصفحة تظهر بمظهر مهني، وأستطيع تحديثها بنفسي في أي وقت.",
      fr: "La page a un rendu professionnel, et je peux la mettre à jour moi-même à tout moment.",
    },
  },
];

/** Optional tap demo video URL (mp4/webm), set with NEXT_PUBLIC_PROOF_VIDEO_URL. */
export function proofVideoUrl(): string {
  const value = process.env.NEXT_PUBLIC_PROOF_VIDEO_URL?.trim();
  return value && /^https?:\/\//i.test(value) ? value.slice(0, 500) : "";
}

/** Optional photo URLs, comma separated, set with NEXT_PUBLIC_PROOF_PHOTOS. */
export function proofPhotos(): string[] {
  const raw = process.env.NEXT_PUBLIC_PROOF_PHOTOS?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => /^https?:\/\//i.test(item))
    .map((item) => item.slice(0, 500))
    .slice(0, 3);
}
