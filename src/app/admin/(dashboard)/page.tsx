import Link from "next/link";
import type { Metadata } from "next";
import AdminListControls from "@/components/admin-list-controls";
import BackupBox from "@/components/backup-box";
import SystemCheck, { type SystemRow } from "@/components/system-check";
import {
  ChartIcon,
  ContactIcon,
  DownloadIcon,
  ExternalIcon,
  EyeIcon,
  PencilIcon,
  PlusIcon,
  QrIcon,
} from "@/components/icons";
import { btnGhostSm, btnPrimary, btnPrimarySm, cardClass } from "@/components/ui";
import { usingDefaultPassword } from "@/lib/auth";
import { hasPreImportSnapshot, lastAutoBackup } from "@/lib/autobackup";
import { listClients, type Client } from "@/lib/clients";
import { formatDateTime } from "@/lib/format";
import { fmt, getDict, type Dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { listStats, totalClicks } from "@/lib/stats";
import { systemReport } from "@/lib/system-check";

export async function generateMetadata(): Promise<Metadata> {
  const d = getDict(await getLang());
  return { title: d.adMetaTitle };
}

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string | string[]; sort?: string | string[] }>;
};

const SORTS = ["updated", "created", "name", "views"] as const;
type SortKey = (typeof SORTS)[number];

function firstValue(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

function sortClients(
  clients: Client[],
  sort: SortKey,
  viewsBySlug: Map<string, number>,
  lang: "ar" | "fr",
): Client[] {
  const rows = [...clients];
  if (sort === "name") {
    rows.sort((a, b) => a.name.localeCompare(b.name, lang === "fr" ? "fr" : "ar"));
  } else if (sort === "created") {
    rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  } else if (sort === "views") {
    rows.sort(
      (a, b) =>
        (viewsBySlug.get(b.slug) ?? 0) - (viewsBySlug.get(a.slug) ?? 0) ||
        (a.updatedAt < b.updatedAt ? 1 : -1),
    );
  } else {
    rows.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }
  return rows;
}

function systemRows(d: Dict): SystemRow[] {
  const report = systemReport();
  const rows: SystemRow[] = [
    {
      label: d.sysStorage,
      value:
        report.storage === "blob"
          ? d.sysStorageBlob
          : report.storage === "local"
            ? d.sysStorageLocal
            : d.sysStorageNone,
      status: report.storage === "blob" ? "ok" : report.storage === "local" ? "warn" : "error",
    },
    {
      label: d.sysPassword,
      value: report.defaultPassword ? d.sysPasswordDefault : d.sysPasswordSet,
      status: report.defaultPassword ? "warn" : "ok",
    },
    {
      label: d.sysSecret,
      value: report.sessionSecret ? d.sysSecretOk : d.sysSecretMissing,
      status: report.sessionSecret ? "ok" : "warn",
    },
    {
      label: d.sysSiteUrl,
      value: report.siteUrl || d.sysSiteUrlMissing,
      status: report.siteUrl ? "ok" : "warn",
    },
    {
      label: d.sysCron,
      value: report.cronSecret ? d.sysCronOk : d.sysCronMissing,
      status: report.cronSecret ? "ok" : "warn",
    },
    {
      label: d.sysLimit,
      value: report.persistentLimit ? d.sysLimitRedis : d.sysLimitMemory,
      status: report.persistentLimit ? "ok" : "warn",
    },
  ];
  return rows;
}

function matches(client: Client, query: string): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  return (
    client.name.toLowerCase().includes(needle) ||
    client.jobTitle.toLowerCase().includes(needle) ||
    client.slug.toLowerCase().includes(needle)
  );
}

export default async function AdminHomePage({ searchParams }: Props) {
  const query = await searchParams;
  const lang = await getLang();
  const d = getDict(lang);
  const q = firstValue(query.q).trim().slice(0, 80);
  const sortParam = firstValue(query.sort);
  const sort: SortKey = (SORTS as readonly string[]).includes(sortParam)
    ? (sortParam as SortKey)
    : "updated";

  let clients: Client[] = [];
  let viewsBySlug = new Map<string, number>();
  let totalViews = 0;
  let clicksTotal = 0;
  let loadError = "";
  try {
    clients = await listClients();
    const stats = await listStats();
    viewsBySlug = new Map(stats.map((s) => [s.slug, s.views]));
    for (const s of stats) {
      totalViews += s.views;
      clicksTotal += totalClicks(s);
    }
  } catch (err) {
    console.error("listClients error:", err);
    loadError = d.adLoadError;
  }

  let autoBackupDate = "";
  let preImportSnapshot = false;
  if (!loadError) {
    const last = await lastAutoBackup();
    if (last?.exportedAt) autoBackupDate = formatDateTime(last.exportedAt, lang);
    preImportSnapshot = await hasPreImportSnapshot();
  }

  const total = clients.length;
  const visible = sortClients(
    clients.filter((c) => matches(c, q)),
    sort,
    viewsBySlug,
    lang,
  );

  return (
    <div className="space-y-6">
      {usingDefaultPassword() && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold leading-6 text-amber-800">
          {d.adDefaultPwWarning}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{d.adTitle}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {total === 0
              ? d.adEmptySub
              : q
                ? fmt(d.adCountMatch, { v: visible.length, t: total })
                : total === 1
                  ? d.adCountOne
                  : fmt(d.adCountMany, { n: total })}
          </p>
        </div>
        {total > 0 && !loadError && (
          <a href="/api/admin/stats.csv" download className={btnGhostSm}>
            <DownloadIcon className="h-4 w-4" />
            {d.adCsv}
          </a>
        )}
      </div>

      {loadError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold leading-7 text-red-700">
          {loadError}
        </div>
      ) : total === 0 ? (
        <div
          className={`${cardClass} flex flex-col items-center gap-3 px-6 py-14 text-center`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ContactIcon className="h-7 w-7" />
          </span>
          <h2 className="text-lg font-extrabold text-slate-900">{d.adStartTitle}</h2>
          <p className="max-w-sm text-sm leading-7 text-slate-500">{d.adStartText}</p>
          <Link href="/admin/new" className={`${btnPrimary} mt-2`}>
            <PlusIcon className="h-4 w-4" />
            {d.adStartBtn}
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                <EyeIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-emerald-800/80">
                  {d.adTotalViews}
                </p>
                <p className="text-2xl font-extrabold leading-tight text-emerald-900">
                  {totalViews}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-700">
                <ChartIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-500">
                  {d.adTotalClicks}
                </p>
                <p className="text-2xl font-extrabold leading-tight text-slate-900">
                  {clicksTotal}
                </p>
              </div>
            </div>
          </div>

          <div className={`${cardClass} p-4 sm:p-5`}>
            <AdminListControls q={q} sort={sort} lang={lang} />
          </div>

          {visible.length === 0 ? (
            <div
              className={`${cardClass} flex flex-col items-center gap-3 px-6 py-12 text-center`}
            >
              <h2 className="text-base font-extrabold text-slate-900">
                {d.adNoResults}
              </h2>
              <p className="max-w-sm text-sm leading-7 text-slate-500">
                {fmt(d.adNoResultsText, { q })}
              </p>
              <Link href={`/admin?sort=${sort}`} className={`${btnGhostSm} mt-1`}>
                {d.adClearSearch}
              </Link>
            </div>
          ) : (
            <div className="grid gap-3">
              {visible.map((client) => (
                <div
                  key={client.slug}
                  className={`${cardClass} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {client.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={client.avatarUrl}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100 text-xl font-extrabold text-teal-700">
                        {client.name.trim().charAt(0) || "؟"}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-extrabold text-slate-900">
                        {client.name}
                      </h2>
                      <p className="truncate text-[13px] font-medium text-slate-500">
                        {client.jobTitle}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p
                          dir="ltr"
                          className="truncate text-xs font-semibold text-emerald-700"
                        >
                          /{client.slug}
                        </p>
                        <span
                          title={d.adViewsTitle}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-600"
                        >
                          <EyeIcon className="h-3 w-3 text-slate-500" />
                          {fmt(d.adViews, { n: viewsBySlug.get(client.slug) ?? 0 })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      href={`/${client.slug}`}
                      target="_blank"
                      className={btnGhostSm}
                    >
                      <ExternalIcon className="h-4 w-4" />
                      {d.view}
                    </Link>
                    <Link
                      href={`/admin/${client.slug}#share`}
                      className={btnGhostSm}
                    >
                      <QrIcon className="h-4 w-4" />
                      QR
                    </Link>
                    <Link href={`/admin/${client.slug}`} className={btnPrimarySm}>
                      <PencilIcon className="h-4 w-4" />
                      {d.edit}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!loadError && (
        <BackupBox
          lang={lang}
          lastBackupAt={autoBackupDate}
          hasSnapshot={preImportSnapshot}
        />
      )}

      {!loadError && <SystemCheck lang={lang} rows={systemRows(d)} />}
    </div>
  );
}
