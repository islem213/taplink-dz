import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { waLink } from "@/lib/format";
import { getLang } from "@/lib/lang";
import { contactWhatsApp } from "@/lib/site";

export const dynamic = "force-dynamic";

const CONTENT = {
  fr: {
    title: "Conditions d'utilisation",
    intro:
      "En utilisant TapLink DZ, vous acceptez les conditions ci-dessous.",
    sections: [
      {
        heading: "Service",
        body: "TapLink DZ fournit des cartes de visite NFC et des profils numériques personnels accessibles par un lien.",
      },
      {
        heading: "Contenu",
        body: "Le titulaire du profil est responsable des informations publiées sur sa page.",
      },
      {
        heading: "Fonctionnement",
        body: "L'affichage du profil nécessite une connexion Internet. La lecture NFC dépend de la compatibilité et de la configuration du téléphone ; le QR code reste une alternative.",
      },
      {
        heading: "Abonnement",
        body: "Aucun abonnement obligatoire n'est demandé pour utiliser une carte et son profil.",
      },
      {
        heading: "Contact",
        body: "Pour toute question, écrivez-nous sur WhatsApp depuis le bouton ci-dessous.",
      },
    ],
  },
  ar: {
    title: "شروط الاستخدام",
    intro: "باستخدامك TapLink DZ، فإنك توافق على الشروط التالية.",
    sections: [
      {
        heading: "الخدمة",
        body: "تقدّم TapLink DZ بطاقات عمل NFC وصفحات رقمية شخصية يمكن الوصول إليها عبر رابط.",
      },
      {
        heading: "المحتوى",
        body: "صاحب الصفحة مسؤول عن المعلومات المنشورة فيها.",
      },
      {
        heading: "طريقة العمل",
        body: "يتطلب عرض الصفحة اتصالاً بالإنترنت. تعتمد قراءة NFC على توافق الهاتف وإعداداته، ويبقى رمز QR بديلاً.",
      },
      {
        heading: "الاشتراك",
        body: "لا يُطلب أي اشتراك إلزامي لاستخدام البطاقة وصفحتها.",
      },
      {
        heading: "التواصل",
        body: "لأي سؤال، راسلنا على واتساب من الزر أدناه.",
      },
    ],
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const c = CONTENT[lang];
  return {
    title: c.title,
    description: c.intro,
    alternates: { canonical: "/terms" },
  };
}

export default async function TermsPage() {
  const lang = await getLang();
  const c = CONTENT[lang];
  const whatsapp = contactWhatsApp();
  return (
    <LegalPage
      lang={lang}
      title={c.title}
      intro={c.intro}
      sections={[...c.sections]}
      contactHref={whatsapp ? waLink(whatsapp) : ""}
    />
  );
}
