import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NfcWriter from "@/components/nfc-writer";
import PrintButton from "@/components/print-button";
import { ExternalIcon, NfcIcon, QrIcon } from "@/components/icons";
import { btnGhostSm } from "@/components/ui";
import { getClient } from "@/lib/clients";
import { getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { requestOrigin } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getDict(await getLang());
  return { title: d.pkMetaTitle.replace("{slug}", slug) };
}

/** Print-ready QR sheet plus NFC write helper for one client page. */
export default async function PackPage({ params }: Props) {
  const { slug } = await params;
  const [client, lang, origin] = await Promise.all([
    getClient(slug),
    getLang(),
    requestOrigin(),
  ]);
  if (!client) notFound();
  const d = getDict(lang);
  const pageUrl = `${origin}/${client.slug}`;
  const nfcUrl = `${origin}/${client.slug}?src=nfc`;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href={`/admin/${client.slug}`} className={btnGhostSm}>
          {d.pkBack}
        </Link>
        <PrintButton label={d.pkPrint} />
      </div>

      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm print:border-0 print:p-0 print:shadow-none sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              TapLink DZ
            </p>
            <h1 className="mt-1 text-2xl font-black text-slate-900">
              {client.name}
            </h1>
            {client.jobTitle && (
              <p className="mt-0.5 text-sm font-bold text-slate-500">
                {client.jobTitle}
              </p>
            )}
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800">
            <NfcIcon className="h-4 w-4" />
            {d.pkTitle}
          </span>
        </header>
        <p className="mt-3 text-xs text-slate-500">{d.pkSub}</p>

        <div className="mt-6 grid gap-6 sm:grid-cols-[220px_1fr] sm:items-start">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/qr/${client.slug}`}
              alt={d.sbQrAlt.replace("{slug}", client.slug)}
              width={200}
              height={200}
              className="h-48 w-48 rounded-xl border border-slate-200 bg-white p-2"
            />
            <p className="mt-2 flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <QrIcon className="h-3.5 w-3.5" />
              {d.pkQrTitle}
            </p>
            <a
              href={`/api/qr/${client.slug}?download=1`}
              className="no-print mt-2 text-xs font-bold text-emerald-700 hover:underline"
            >
              {d.sbQrDownload}
            </a>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-extrabold text-slate-500">{d.pkPageUrl}</p>
              <p
                dir="ltr"
                className="mt-1 break-all rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm font-bold text-slate-800"
              >
                {pageUrl}
              </p>
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-500">{d.pkNfcUrl}</p>
              <p
                dir="ltr"
                className="mt-1 break-all rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm font-bold text-slate-800"
              >
                {nfcUrl}
              </p>
            </div>
            <a
              href={`/${client.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btnGhostSm} no-print`}
            >
              <ExternalIcon className="h-4 w-4" />
              {d.sbPreview}
            </a>
          </div>
        </div>

        <section className="mt-8">
          <h2 className="text-sm font-extrabold text-slate-900">{d.pkStepsTitle}</h2>
          <ol className="mt-3 space-y-2 text-sm leading-7 text-slate-600">
            <li>1. {d.pkStep1}</li>
            <li>2. {d.pkStep2}</li>
            <li>3. {d.pkStep3}</li>
          </ol>
          <p className="mt-2 text-xs leading-6 text-slate-500">{d.pkIphoneNote}</p>
        </section>

        <div className="no-print mt-6">
          <NfcWriter url={nfcUrl} lang={lang} />
        </div>
      </article>
    </div>
  );
}
