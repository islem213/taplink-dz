import { MAX_CUSTOM_LINKS } from "./client-types";
import { deleteJson, getJson, listJson, putJson } from "./storage";

export const TRACK_TARGETS = [
  "whatsapp",
  "phone",
  "vcard",
  "linkedin",
  "facebook",
  "instagram",
  "location",
  "copy_link",
  "share",
] as const;

export type FixedTarget = (typeof TRACK_TARGETS)[number];
/** Fixed buttons plus custom links named "link:<index>". */
export type TrackTarget = FixedTarget | `link:${number}`;

/** Where a visit came from: NFC card, QR code, or a shared/direct link. */
export const SOURCE_KEYS = ["nfc", "qr", "link"] as const;
export type SourceKey = (typeof SOURCE_KEYS)[number];
export type SourceCounts = Record<SourceKey, number>;

export function isSourceKey(value: unknown): value is SourceKey {
  return (
    typeof value === "string" &&
    (SOURCE_KEYS as readonly string[]).includes(value)
  );
}

export function emptySources(): SourceCounts {
  return { nfc: 0, qr: 0, link: 0 };
}

export type DayStats = { views: number; clicks: number; sources: SourceCounts };

export type Stats = {
  slug: string;
  views: number;
  clicks: Partial<Record<TrackTarget, number>>;
  sources: SourceCounts;
  /** Daily totals, keyed by Algeria date "YYYY-MM-DD" (GMT+1). */
  days: Record<string, DayStats>;
  updatedAt: string;
};

export function isTrackTarget(value: unknown): value is TrackTarget {
  if (typeof value !== "string") return false;
  if ((TRACK_TARGETS as readonly string[]).includes(value)) return true;
  if (!value.startsWith("link:")) return false;
  const index = Number(value.slice(5));
  return Number.isInteger(index) && index >= 0 && index < MAX_CUSTOM_LINKS;
}

function statsKey(slug: string): string {
  return "stats/" + slug;
}

function count(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;
}

function readSources(raw: unknown): SourceCounts {
  const row =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    nfc: count(row.nfc),
    qr: count(row.qr),
    link: count(row.link),
  };
}

const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const KEEP_DAYS = 30;
/** Algeria uses GMT+1 all year. */
const ALGERIA_OFFSET_MS = 60 * 60 * 1000;

/** Day key in Algeria time (GMT+1), e.g. "2026-12-24". */
export function dayKey(date: Date = new Date()): string {
  return new Date(date.getTime() + ALGERIA_OFFSET_MS).toISOString().slice(0, 10);
}

export function shiftDayKey(key: string, deltaDays: number): string {
  return new Date(Date.parse(key + "T00:00:00Z") + deltaDays * 86400000)
    .toISOString()
    .slice(0, 10);
}

export function normalizeStats(slug: string, raw: Partial<Stats> | null): Stats {
  const clicks: Partial<Record<TrackTarget, number>> = {};
  for (const target of TRACK_TARGETS) {
    clicks[target] = count(raw?.clicks?.[target]);
  }
  const rawClicks = raw?.clicks;
  if (rawClicks && typeof rawClicks === "object") {
    for (const [key, value] of Object.entries(rawClicks)) {
      if (key.startsWith("link:") && isTrackTarget(key)) {
        const n = count(value);
        if (n > 0) clicks[key] = n;
      }
    }
  }
  const days: Record<string, DayStats> = {};
  const rawDays = raw?.days;
  if (rawDays && typeof rawDays === "object") {
    for (const [key, value] of Object.entries(rawDays)) {
      if (!DAY_KEY_RE.test(key) || !value || typeof value !== "object") continue;
      const row = value as Partial<DayStats>;
      const views = count(row.views);
      const clicksCount = count(row.clicks);
      const sources = readSources(row.sources);
      if (views > 0 || clicksCount > 0 || hasSources(sources)) {
        days[key] = { views, clicks: clicksCount, sources };
      }
    }
  }
  return {
    slug,
    views: count(raw?.views),
    clicks,
    sources: readSources(raw?.sources),
    days,
    updatedAt: raw?.updatedAt ?? "",
  };
}

export function hasSources(sources: SourceCounts): boolean {
  return sources.nfc > 0 || sources.qr > 0 || sources.link > 0;
}

/** Drops daily entries older than KEEP_DAYS so a record stays small. */
function pruneDays(days: Record<string, DayStats>, today: string): void {
  const cutoff = shiftDayKey(today, -KEEP_DAYS);
  for (const key of Object.keys(days)) {
    if (key < cutoff) delete days[key];
  }
}

/** Views and clicks per day for the last `length` days, oldest first. */
export function dailySeries(
  stats: Stats,
  length = 7,
): { date: string; views: number; clicks: number }[] {
  const out: { date: string; views: number; clicks: number }[] = [];
  const today = dayKey();
  for (let i = length - 1; i >= 0; i -= 1) {
    const date = shiftDayKey(today, -i);
    const day = stats.days[date];
    out.push({ date, views: day?.views ?? 0, clicks: day?.clicks ?? 0 });
  }
  return out;
}

/** Visits, clicks and sources for the last `length` days. */
export function periodTotals(
  stats: Stats,
  length: number,
): { views: number; clicks: number; sources: SourceCounts } {
  const sources = emptySources();
  let views = 0;
  let clicks = 0;
  const today = dayKey();
  for (let i = 0; i < length; i += 1) {
    const day = stats.days[shiftDayKey(today, -i)];
    if (!day) continue;
    views += day.views;
    clicks += day.clicks;
    for (const key of SOURCE_KEYS) sources[key] += day.sources?.[key] ?? 0;
  }
  return { views, clicks, sources };
}

export function totalClicks(stats: Stats): number {
  let sum = 0;
  for (const n of Object.values(stats.clicks)) sum += n ?? 0;
  return sum;
}

export async function getStats(slug: string): Promise<Stats> {
  return normalizeStats(slug, await getJson<Partial<Stats>>(statsKey(slug)));
}

/** Views and clicks for every page, read with one listing. */
export async function listStats(): Promise<Stats[]> {
  const rows = await listJson<Partial<Stats>>("stats/");
  const out: Stats[] = [];
  for (const row of rows) {
    if (typeof row.slug === "string" && row.slug) {
      out.push(normalizeStats(row.slug, row));
    }
  }
  return out;
}

/* Updates run one after another, so two quick clicks do not lose a count. */
let chain: Promise<unknown> = Promise.resolve();

function serial<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function bump(
  slug: string,
  kind: "view" | "click",
  target?: TrackTarget,
  source: SourceKey = "link",
): Promise<void> {
  return serial(async () => {
    const stats = await getStats(slug);
    const today = dayKey();
    let day = stats.days[today];
    if (!day) {
      day = { views: 0, clicks: 0, sources: emptySources() };
      stats.days[today] = day;
    }
    if (kind === "view") {
      stats.views += 1;
      day.views += 1;
      stats.sources[source] += 1;
      day.sources[source] += 1;
    } else if (target) {
      stats.clicks[target] = (stats.clicks[target] ?? 0) + 1;
      day.clicks += 1;
    }
    pruneDays(stats.days, today);
    stats.updatedAt = new Date().toISOString();
    await putJson(statsKey(slug), stats);
  });
}

export function recordView(
  slug: string,
  source: SourceKey = "link",
): Promise<void> {
  return bump(slug, "view", undefined, source);
}

export function recordClick(slug: string, target: TrackTarget): Promise<void> {
  return bump(slug, "click", target);
}

/** Writes a full record (used when restoring a backup). */
export function saveStats(input: Stats): Promise<void> {
  return serial(async () => {
    const stats = normalizeStats(input.slug, input);
    pruneDays(stats.days, dayKey());
    stats.updatedAt = new Date().toISOString();
    await putJson(statsKey(stats.slug), stats);
  });
}

export function renameStats(from: string, to: string): Promise<void> {
  return serial(async () => {
    const stats = await getStats(from);
    stats.slug = to;
    await putJson(statsKey(to), stats);
    await deleteJson(statsKey(from));
  });
}

export async function removeStats(slug: string): Promise<void> {
  await deleteJson(statsKey(slug));
}
