import Link from "next/link";
import { ChartIcon, EyeIcon } from "./icons";
import { cardClass } from "./ui";
import type { Client } from "@/lib/clients";
import { getDict, type Dict, type DictKey, type Lang } from "@/lib/i18n";
import {
  dailySeries,
  getStats,
  SOURCE_KEYS,
  totalClicks,
  TRACK_TARGETS,
  type SourceKey,
  type Stats,
  type TrackTarget,
} from "@/lib/stats";

const TARGET_KEYS: Record<string, DictKey> = {
  whatsapp: "tw",
  phone: "tp",
  vcard: "tv",
  location: "tloc",
  copy_link: "tcopy",
  share: "tshare",
};

const SOURCE_LABEL_KEYS: Record<SourceKey, DictKey> = {
  nfc: "srcNfc",
  qr: "srcQr",
  link: "srcLink",
};

function dateFormat(lang: Lang) {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "ar-u-nu-latn", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "Africa/Algiers",
  });
}

function targetLabel(target: TrackTarget, client: Client | undefined, d: Dict, lang: Lang): string {
  if (target.startsWith("link:")) {
    const index = Number(target.slice(5));
    const custom = client?.links[index]?.label;
    if (custom) return custom;
    return d.scLinkFallback.replace("{n}", String(index + 1));
  }
  const key = TARGET_KEYS[target];
  if (key && key in d) return d[key as DictKey] as string;
  return target;
}

export default async function StatsCard({
  slug,
  client,
  lang = "ar",
  range = 7,
}: {
  slug: string;
  client?: Client;
  lang?: Lang;
  range?: number;
}) {
  const d = getDict(lang);
  const days = range === 30 ? 30 : 7;
  let stats: Stats = {
    slug,
    views: 0,
    clicks: {},
    sources: { nfc: 0, qr: 0, link: 0 },
    days: {},
    updatedAt: "",
  };
  try {
    stats = await getStats(slug);
  } catch (err) {
    console.error("getStats error:", err);
  }

  const series = dailySeries(stats, days);
  const df = dateFormat(lang);

  // Fixed buttons plus every custom link with clicks.
  const clickedCustom = Object.keys(stats.clicks)
    .filter(
      (key): key is TrackTarget =>
        key.startsWith("link:") && (stats.clicks[key as TrackTarget] ?? 0) > 0,
    )
    .sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)));
  const buttonTargets: TrackTarget[] = [...TRACK_TARGETS, ...clickedCustom];

  function rangeHref(n: number): string {
    return n === 7 ? `/admin/${slug}#stats` : `/admin/${slug}?range=${n}#stats`;
  }

  return (
    <section id="stats" className={`${cardClass} scroll-mt-24 p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <ChartIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{d.scTitle}</h2>
          <p className="text-xs text-slate-500">{d.scDesc}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
            <EyeIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-bold text-emerald-800/80">{d.scViews}</p>
            <p className="text-2xl font-extrabold leading-tight text-emerald-900">
              {stats.views}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 sm:col-span-2">
          <p className="text-[13px] font-bold text-slate-600">{d.adTotalClicks}</p>
          <p className="text-xl font-extrabold leading-tight text-slate-900">
            {totalClicks(stats)}
          </p>
        </div>

        {buttonTargets.map((target) => (
          <div
            key={target}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5"
          >
            <p className="min-w-0 truncate text-[13px] font-bold text-slate-600">
              {targetLabel(target, client, d, lang)}
            </p>
            <p className="text-xl font-extrabold leading-tight text-slate-900">
              {stats.clicks[target] ?? 0}
            </p>
          </div>
        ))}
      </div>

      {/* Traffic sources: NFC, QR, link */}
      <div className="mt-5">
        <h3 className="text-sm font-extrabold text-slate-800">{d.scSources}</h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {SOURCE_KEYS.map((key) => (
            <div
              key={key}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3"
            >
              <p className="text-[13px] font-bold text-slate-600">
                {d[SOURCE_LABEL_KEYS[key]]}
              </p>
              <p className="text-lg font-extrabold leading-tight text-slate-900">
                {stats.sources[key]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Daily table */}
      <div className="mt-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-800">
            {d.scLastDays.replace("{n}", String(days))}
          </h3>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-500 sm:inline">
              {d.scSub}
            </span>
            <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white text-xs font-bold">
              <Link
                href={rangeHref(7)}
                className={`px-2.5 py-1.5 transition ${
                  days === 7
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {d.scRange7}
              </Link>
              <Link
                href={rangeHref(30)}
                className={`px-2.5 py-1.5 transition ${
                  days === 30
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {d.scRange30}
              </Link>
            </div>
          </div>
        </div>
        <div className="max-h-[420px] overflow-auto rounded-2xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-2.5 text-start font-bold">{d.scDay}</th>
                <th className="px-4 py-2.5 text-center font-bold">{d.scViewsCol}</th>
                <th className="px-4 py-2.5 text-center font-bold">{d.scClicksCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {series.map((day, index) => {
                const isToday = index === series.length - 1;
                return (
                  <tr
                    key={day.date}
                    className={isToday ? "bg-emerald-50/60" : "bg-white"}
                  >
                    <td className="px-4 py-2.5 font-semibold text-slate-700">
                      {df.format(new Date(day.date + "T12:00:00Z"))}
                      {isToday && (
                        <span className="mr-2 ms-2 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          {d.scToday}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center font-extrabold text-slate-900">
                      {day.views}
                    </td>
                    <td className="px-4 py-2.5 text-center font-extrabold text-slate-900">
                      {day.clicks}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
