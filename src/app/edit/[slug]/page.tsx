import Link from "next/link";
import type { Metadata } from "next";
import ClientForm from "@/components/client-form";
import LangToggle from "@/components/lang-toggle";
import { ExternalIcon, Logo } from "@/components/icons";
import { getClient } from "@/lib/clients";
import { isValidEditToken } from "@/lib/auth";
import { dirOf, fmt, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = {
  title: "تحديث معلوماتي",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

async function InvalidLink() {
  const lang = await getLang();
  const d = getDict(lang);
  return (
    <main
      dir={dirOf(lang)}
      lang={lang}
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f6f5f0] px-4"
    >
      <div className="animate-fade-up relative w-full max-w-sm rounded-[28px] border border-white/80 bg-white/90 p-8 text-center shadow-xl backdrop-blur">
        <div className="flex justify-center">
          <Logo size={48} />
        </div>
        <h1 className="mt-5 text-lg font-extrabold text-slate-900">
          {d.epInvalidTitle}
        </h1>
        <p className="mt-2 text-sm leading-7 text-slate-500">{d.epInvalidText}</p>
      </div>
    </main>
  );
}

export default async function ClientEditPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const token = typeof query.token === "string" ? query.token : undefined;

  if (!isValidEditToken(slug, token)) return <InvalidLink />;

  const [client, lang] = await Promise.all([getClient(slug), getLang()]);
  if (!client || !token) return <InvalidLink />;
  const d = getDict(lang);
  const dir = dirOf(lang);

  return (
    <main
      dir={dir}
      lang={lang}
      className="relative min-h-dvh overflow-hidden bg-[#f6f5f0] px-4 py-8 sm:py-12"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-emerald-300/30 blur-3xl" />
        <div className="absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-teal-300/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.05)_1px,transparent_0)] [background-size:22px_22px]" />
      </div>

      <div className="animate-fade-up relative mx-auto max-w-2xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                {d.epTitle}
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                {fmt(d.epHello, { name: client.name })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle lang={lang} />
            <Link
              href={`/${client.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <ExternalIcon className="h-4 w-4" />
              {d.epViewPage}
            </Link>
          </div>
        </header>

        <p className="mb-6 rounded-2xl border border-emerald-200/70 bg-emerald-50/80 px-4 py-3 text-sm leading-7 text-emerald-900">
          {d.epNotice}{" "}
          <Link
            href={`/${client.slug}`}
            dir="ltr"
            className="font-bold underline decoration-emerald-400 underline-offset-4"
          >
            /{client.slug}
          </Link>
        </p>

        <ClientForm
          mode="edit"
          initial={client}
          token={token}
          lang={lang}
          cancelHref={`/${client.slug}`}
          submitLabel={d.epSubmit}
        />
      </div>
    </main>
  );
}
