import Link from "next/link";
import { Logo } from "@/components/icons";
import { btnPrimary } from "@/components/ui";
import { APP_NAME } from "@/lib/i18n";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f6f5f0] px-4">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-teal-300/30 blur-3xl" />
      </div>
      <div className="animate-fade-up relative max-w-sm text-center">
        <div className="flex justify-center">
          <Logo size={52} />
        </div>
        <p className="mt-6 text-6xl font-black text-emerald-600/25">404</p>
        <h1 className="mt-2 text-xl font-extrabold text-slate-900">
          الصفحة غير موجودة
        </h1>
        <p className="mt-1 text-base font-bold text-slate-700" dir="ltr" lang="fr">
          Page introuvable
        </p>
        <p className="mt-2 text-sm leading-7 text-slate-500">
          تأكد من الرابط، أو اطلب من صاحب الصفحة رابطاً صحيحاً.
        </p>
        <p className="mt-1 text-sm leading-7 text-slate-500" dir="ltr" lang="fr">
          Vérifiez le lien ou demandez un lien correct au propriétaire.
        </p>
        <Link href="/" className={`${btnPrimary} mt-6`}>
          العودة إلى الرئيسية · Retour à l&apos;accueil
        </Link>
        <p className="mt-6 text-[11px] font-semibold text-slate-400">{APP_NAME}</p>
      </div>
    </main>
  );
}
