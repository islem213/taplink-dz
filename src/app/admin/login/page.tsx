import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import LangToggle from "@/components/lang-toggle";
import LoginForm from "@/components/login-form";
import { Logo } from "@/components/icons";
import { isAdmin } from "@/lib/auth";
import { APP_NAME, dirOf, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = {
  title: "دخول لوحة الإدارة",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  const lang = await getLang();
  const d = getDict(lang);

  const showDevHint =
    process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD;

  return (
    <main
      dir={dirOf(lang)}
      lang={lang}
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f6f5f0] px-4 py-10"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-teal-300/30 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.05)_1px,transparent_0)] [background-size:22px_22px]" />
      </div>

      <div className="animate-fade-up relative w-full max-w-sm rounded-[28px] border border-white/80 bg-white/85 p-8 shadow-[0_30px_80px_-30px_rgba(13,110,99,0.35)] backdrop-blur-xl">
        <div className="flex justify-center">
          <LangToggle lang={lang} />
        </div>
        <div className="mt-4 flex flex-col items-center text-center">
          <Logo size={52} />
          <h1 className="mt-4 text-xl font-extrabold text-slate-900">{d.lgTitle}</h1>
          <p className="mt-1.5 text-sm leading-6 text-slate-500">{d.lgDesc}</p>
        </div>

        <LoginForm lang={lang} />

        {showDevHint && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-800">
            {d.lgDevHint}
          </p>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs font-bold text-slate-500 transition hover:text-slate-800"
          >
            {d.lgBack}
          </Link>
        </div>
        <p className="mt-3 text-center text-[11px] font-semibold text-slate-400">
          {APP_NAME}
        </p>
      </div>
    </main>
  );
}
