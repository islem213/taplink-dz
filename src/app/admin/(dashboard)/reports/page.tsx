import Link from "next/link";
import type { Metadata } from "next";
import { ChartIcon, WhatsAppIcon } from "@/components/icons";
import { cardClass } from "@/components/ui";
import { listClients, type Client } from "@/lib/clients";
import { waLink } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { reportMessage } from "@/lib/reports";
import { requestOrigin } from "@/lib/site";
import { listStats, normalizeStats, periodTotals, type Stats } from "@/lib/stats";

export async function generateMetadata(): Promise<Metadata> {
  const d = getDict(await getLang());
  return { title: d.rpMetaTitle };
}

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ range?: string | string[] }>;
};

export default async function ReportsPage({ searchParams }: Props) {
  const query = await searchParams;
  const range = typeof query.range === "string" ? query.range : "";
  const days: 7 | 30 = range === "30" ? 30 : 7;
  const [lang, origin] = await Promise.all([getLang(), requestOrigin()]);
  const d = getDict(lang);

  let clients: Client[] = [];
  let stats: Stats[] = [];
  let loadError = "";
  try {
    [clients, stats] = await Promise.all([listClients(), listStats()]);
  } catch (err) {
    console.error("Reports load error:", err);
    loadError = d.rpLoadError;
  }
  const bySlug = new Map(stats.map((s) => [s.slug, s]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ChartIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{d.rpTitle}</h1>
            <p className="mt-1 text-sm text-slate-500">{d.rpSub}</p>
          </div>
        </div>
        <div className="inline-flex overflow-hidden rounded-xl border border-slate-200 bg-white text-xs font-bold">
          <Link
            href="/admin/reports"
            className={`px-3 py-2 transition ${
              days === 7 ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {d.rpRange7}
          </Link>
          <Link
            href="/admin/reports?range=30"
            className={`px-3 py-2 transition ${
              days === 30 ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {d.rpRange30}
          </Link>
        </div>
      </div>

      {loadError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold leading-7 text-red-700">
          {loadError}
        </div>
      ) : clients.length === 0 ? (
        <div className={`${cardClass} px-6 py-14 text-center text-sm text-slate-500`}>
          {d.rpEmpty}
        </div>
      ) : (
        <div className="grid gap-3">
          {clients.map((client) => {
            const s = bySlug.get(client.slug) ?? normalizeStats(client.slug, null);
            const totals = periodTotals(s, days);
            const waHref = client.whatsapp
              ? waLink(
                  client.whatsapp,
                  reportMessage(client, s, days, lang, origin),
                )
              : "";
            return (
              <article
                key={client.slug}
                className={`${cardClass} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}
              >
                <div className="min-w-0">
                  <h2 dir="auto" className="break-words text-[15px] font-extrabold text-slate-900">
                    {client.name}
                  </h2>
                  <p dir="ltr" className="mt-0.5 text-xs font-semibold text-emerald-700">
                    /{client.slug}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-center">
                    <p className="text-[10px] font-bold text-emerald-800/80">{d.rpViews}</p>
                    <p className="text-lg font-extrabold leading-tight text-emerald-900">
                      {totals.views}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-center">
                    <p className="text-[10px] font-bold text-slate-500">{d.rpClicks}</p>
                    <p className="text-lg font-extrabold leading-tight text-slate-900">
                      {totals.clicks}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-[11px] font-bold text-slate-600">
                    <p className="text-[10px] font-bold text-slate-500">{d.rpSources}</p>
                    <p className="mt-0.5" dir="ltr">
                      {d.srcNfc} {totals.sources.nfc} · {d.srcQr} {totals.sources.qr} ·{" "}
                      {d.srcLink} {totals.sources.link}
                    </p>
                  </div>
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-[#1fb958]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      {d.rpSend}
                    </a>
                  ) : (
                    <span className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-400">
                      {d.rpNoWa}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
