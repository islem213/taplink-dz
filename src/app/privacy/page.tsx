import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { waLink } from "@/lib/format";
import { getLang } from "@/lib/lang";
import { contactWhatsApp } from "@/lib/site";

export const dynamic = "force-dynamic";

const CONTENT = {
  fr: {
    title: "Politique de confidentialité",
    intro:
      "TapLink DZ respecte votre vie privée. Cette page explique quelles données sont utilisées et pourquoi.",
    sections: [
      {
        heading: "Données des profils",
        body: "Les informations affichées sur un profil (nom, métier, présentation, photo, coordonnées et liens) sont fournies par le titulaire du profil. Elles sont publiées sur sa page publique.",
      },
      {
        heading: "Statistiques",
        body: "Chaque page enregistre le nombre de visites et les clics sur les boutons, sans compte utilisateur. Ces statistiques servent uniquement à afficher l'activité du profil.",
      },
      {
        heading: "Hébergement et cookies",
        body: "Le site est hébergé sur Vercel. Un cookie technique mémorise la langue choisie (arabe ou français). Aucun cookie publicitaire n'est utilisé.",
      },
      {
        heading: "Contact",
        body: "Pour toute demande sur vos données, contactez-nous sur WhatsApp depuis le bouton ci-dessous.",
      },
    ],
  },
  ar: {
    title: "سياسة الخصوصية",
    intro:
      "تحترم TapLink DZ خصوصيتك. توضّح هذه الصفحة البيانات المستخدمة والغرض منها.",
    sections: [
      {
        heading: "بيانات الصفحات",
        body: "المعلومات المعروضة في الصفحة (الاسم، المهنة، النبذة، الصورة، وسائل التواصل والروابط) يقدّمها صاحب الصفحة. وتُنشر على صفحته العامة.",
      },
      {
        heading: "الإحصائيات",
        body: "تسجّل كل صفحة عدد الزيارات والنقرات على الأزرار، بدون حساب مستخدم. تُستخدم هذه الإحصائيات فقط لعرض نشاط الصفحة.",
      },
      {
        heading: "الاستضافة وملفات تعريف الارتباط",
        body: "يُستضاف الموقع على Vercel. يحفظ ملف تعريف ارتباط تقني اللغة المختارة (العربية أو الفرنسية). لا تُستخدم أي ملفات تعريف ارتباط إعلانية.",
      },
      {
        heading: "التواصل",
        body: "لأي طلب بخصوص بياناتك، راسلنا على واتساب من الزر أدناه.",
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
    alternates: { canonical: "/privacy" },
  };
}

export default async function PrivacyPage() {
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
