import { isValidSlug, normalizeLinks, type Client } from "./clients";
import { normalizePhone, normalizeSocial, waDigits } from "./format";
import { normalizeStats, type Stats } from "./stats";
import { themeOf } from "./theme";

const BACKUP_VERSION = 3;
export const BACKUP_APP = "taplink-dz";
export { MAX_BACKUP_BYTES } from "./form";
const MAX_BACKUP_CLIENTS = 1000;

export type BackupFile = {
  app: string;
  version: number;
  exportedAt: string;
  clients: Client[];
  stats: Stats[];
};

export type BackupParseResult = {
  clients: Client[];
  stats: Stats[];
  skipped: number;
  error?: string;
};

export function buildBackup(clients: Client[], stats: Stats[]): BackupFile {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    clients,
    stats,
  };
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function safeImage(value: unknown): string {
  const url = str(value, 500);
  if (!url || /\s/.test(url)) return "";
  if (url.startsWith("https://") || url.startsWith("http://")) return url;
  if (/^\/api\/files\/[A-Za-z0-9._-]+$/.test(url)) return url;
  return "";
}

function isoOr(value: unknown, fallback: string): string {
  const text = str(value, 40);
  return text && !Number.isNaN(Date.parse(text)) ? text : fallback;
}

function toClient(raw: unknown, now: string): Client | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const slug = str(row.slug, 60).toLowerCase();
  const name = str(row.name, 120);
  if (!isValidSlug(slug) || !name) return null;
  return {
    slug,
    name,
    jobTitle: str(row.jobTitle, 120),
    bio: str(row.bio, 800),
    avatarUrl: safeImage(row.avatarUrl),
    coverUrl: safeImage(row.coverUrl),
    theme: themeOf(row.theme),
    whatsapp: waDigits(str(row.whatsapp, 40)),
    waMessage: str(row.waMessage, 200),
    phone: normalizePhone(str(row.phone, 40)),
    linkedin: normalizeSocial(str(row.linkedin, 300), "https://www.linkedin.com/in"),
    facebook: normalizeSocial(str(row.facebook, 300), "https://www.facebook.com"),
    instagram: normalizeSocial(str(row.instagram, 300), "https://www.instagram.com"),
    location: str(row.location, 300),
    links: normalizeLinks(row.links),
    noindex: row.noindex === true,
    createdAt: isoOr(row.createdAt, now),
    updatedAt: isoOr(row.updatedAt, now),
  };
}

/** Reads our own backup format (version 2 or 3). Bad rows are skipped, never thrown. */
export function parseBackup(text: string): BackupParseResult {
  if (typeof text !== "string" || text.trim() === "") {
    return { clients: [], stats: [], skipped: 0, error: "الملف فارغ." };
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return {
      clients: [],
      stats: [],
      skipped: 0,
      error: "الملف ليس بصيغة JSON صالحة. اختر ملف النسخة الاحتياطية الذي صدّرته المنصة.",
    };
  }
  const rawObj =
    data && typeof data === "object" ? (data as Record<string, unknown>) : null;
  const rawList = rawObj && Array.isArray(rawObj.clients) ? rawObj.clients : null;
  if (!rawList) {
    return {
      clients: [],
      stats: [],
      skipped: 0,
      error: "الملف لا يحتوي على نسخة احتياطية صالحة لهذه المنصة.",
    };
  }
  if (rawList.length > MAX_BACKUP_CLIENTS) {
    return {
      clients: [],
      stats: [],
      skipped: 0,
      error: `الملف يحتوي على أكثر من ${MAX_BACKUP_CLIENTS} عميل.`,
    };
  }

  const now = new Date().toISOString();
  const bySlug = new Map<string, Client>();
  let skipped = 0;
  for (const raw of rawList) {
    const client = toClient(raw, now);
    if (!client) {
      skipped += 1;
      continue;
    }
    bySlug.set(client.slug, client);
  }

  const statsBySlug = new Map<string, Stats>();
  const rawStats = rawObj && Array.isArray(rawObj.stats) ? rawObj.stats : [];
  for (const raw of rawStats) {
    if (!raw || typeof raw !== "object") continue;
    const slug = str((raw as Record<string, unknown>).slug, 60).toLowerCase();
    if (!isValidSlug(slug)) continue;
    const stats = normalizeStats(slug, raw as Partial<Stats>);
    const hasCounts =
      stats.views > 0 ||
      Object.values(stats.clicks).some((n) => (n ?? 0) > 0) ||
      Object.keys(stats.days).length > 0;
    if (hasCounts) statsBySlug.set(slug, stats);
  }

  return { clients: [...bySlug.values()], stats: [...statsBySlug.values()], skipped };
}
