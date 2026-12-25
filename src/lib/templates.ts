import type { Lang } from "./i18n";
import type { ThemeKey } from "./theme";

export type Template = {
  key: string;
  label: Record<Lang, string>;
  jobTitle: Record<Lang, string>;
  bio: Record<Lang, string>;
  theme: ThemeKey;
  linkLabels: Record<Lang, string[]>;
};

/** Suggested content for common jobs. Links have labels only; URLs stay empty. */
export const TEMPLATES: Template[] = [
  {
    key: "doctor",
    label: { ar: "طبيب / عيادة", fr: "Médecin / Cabinet" },
    jobTitle: { ar: "طبيب عام", fr: "Médecin généraliste" },
    bio: {
      ar: "أستقبل مرضاي في عيادتي بعنابة. للحجز أو الاستفسار تواصلوا معي عبر واتساب أو الهاتف.",
      fr: "Je reçois mes patients dans mon cabinet à Annaba. Pour un rendez-vous ou une question, contactez-moi par WhatsApp ou téléphone.",
    },
    theme: "blue",
    linkLabels: { ar: ["احجز موعداً", "الموقع"], fr: ["Prendre rendez-vous", "Localisation"] },
  },
  {
    key: "lawyer",
    label: { ar: "محامٍ", fr: "Avocat" },
    jobTitle: { ar: "محامٍ معتمد", fr: "Avocat" },
    bio: {
      ar: "محامٍ معتمد أقدّم الاستشارات والمرافعة في القضايا المدنية والتجارية. تواصلوا معي لتحديد موعد.",
      fr: "Avocat agréé : conseil et défense en droit civil et commercial. Contactez-moi pour un rendez-vous.",
    },
    theme: "slate",
    linkLabels: { ar: ["استشارة قانونية"], fr: ["Consultation juridique"] },
  },
  {
    key: "designer",
    label: { ar: "مصمم / وكالة", fr: "Designer / Agence" },
    jobTitle: { ar: "مصمم جرافيك وهوية بصرية", fr: "Designer graphique et identité visuelle" },
    bio: {
      ar: "أساعد العلامات التجارية على التميّز بهوية بصرية واضحة: شعارات، بطاقات أعمال، وتصاميم لمواقع التواصل.",
      fr: "J'aide les marques à se démarquer avec une identité claire : logos, cartes de visite et visuels pour les réseaux sociaux.",
    },
    theme: "violet",
    linkLabels: { ar: ["معرض أعمالي", "اطلب عرض سعر"], fr: ["Portfolio", "Demander un devis"] },
  },
  {
    key: "restaurant",
    label: { ar: "مطعم / مقهى", fr: "Restaurant / Café" },
    jobTitle: { ar: "مطعم ومأكولات تقليدية", fr: "Restaurant et cuisine traditionnelle" },
    bio: {
      ar: "أطباق تقليدية طازجة في أجواء عائلية. نستقبلكم كل يوم، ويمكنكم حجز طاولتكم عبر الهاتف.",
      fr: "Plats traditionnels frais dans une ambiance familiale. Ouvert tous les jours, réservation par téléphone.",
    },
    theme: "amber",
    linkLabels: { ar: ["قائمة الطعام", "احجز طاولة"], fr: ["Menu", "Réserver une table"] },
  },
  {
    key: "realestate",
    label: { ar: "عقارات", fr: "Immobilier" },
    jobTitle: { ar: "وكيل عقاري", fr: "Agent immobilier" },
    bio: {
      ar: "أرافقكم في بيع وشراء وكراء العقارات بعنابة والضواحي. تواصلوا معي لعرض العقارات المتوفرة.",
      fr: "Je vous accompagne dans la vente, l'achat et la location de biens à Annaba et ses environs.",
    },
    theme: "emerald",
    linkLabels: { ar: ["العقارات المتوفرة", "اطلب تقييماً"], fr: ["Biens disponibles", "Demander une estimation"] },
  },
  {
    key: "general",
    label: { ar: "فارغ", fr: "Vide" },
    jobTitle: { ar: "", fr: "" },
    bio: { ar: "", fr: "" },
    theme: "emerald",
    linkLabels: { ar: [], fr: [] },
  },
];
