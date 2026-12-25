import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions";
import LangToggle from "@/components/lang-toggle";
import { Logo, LogOutIcon, PlusIcon } from "@/components/icons";
import { btnGhost, btnPrimary } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import { APP_NAME, dirOf, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const lang = await getLang();
  const d = getDict(lang);

  return (
    <div dir={dirOf(lang)} lang={lang} className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex items-center gap-3">
            <Logo size={36} />
            <span className="leading-tight">
              <span className="block text-[15px] font-extrabold text-slate-900">
                {APP_NAME}
              </span>
              <span className="block text-[11px] font-semibold text-slate-500">
                {d.adminPanel}
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <LangToggle lang={lang} />
            <Link href="/admin/new" className={btnPrimary}>
              <PlusIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{d.newPage}</span>
              <span className="sm:hidden">{d.newShort}</span>
            </Link>
            <form action={logoutAction}>
              <button type="submit" className={btnGhost} title={d.logout}>
                <LogOutIcon className="h-4 w-4" />
                <span className="hidden sm:inline">{d.logout}</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
