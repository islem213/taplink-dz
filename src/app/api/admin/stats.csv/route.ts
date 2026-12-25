import { isAdmin } from "@/lib/auth";
import { listClients } from "@/lib/clients";
import { MAX_CUSTOM_LINKS } from "@/lib/client-types";
import {
  dayKey,
  listStats,
  totalClicks,
  TRACK_TARGETS,
  type Stats,
  type TrackTarget,
} from "@/lib/stats";

export const dynamic = "force-dynamic";

function cell(value: string | number): string {
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

const LINK_KEYS = Array.from(
  { length: MAX_CUSTOM_LINKS },
  (_, i) => `link:${i}` as TrackTarget,
);

const HEADERS = [
  "slug",
  "name",
  "views",
  "total_clicks",
  ...TRACK_TARGETS,
  ...LINK_KEYS.map((_, i) => `link_${i + 1}`),
];

function clicksOf(stats: Stats, key: TrackTarget): number {
  return stats.clicks[key] ?? 0;
}

export async function GET() {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    const [clients, stats] = await Promise.all([listClients(), listStats()]);
    const bySlug = new Map(stats.map((s) => [s.slug, s]));
    const rows: string[] = [HEADERS.join(",")];
    for (const client of clients) {
      const s = bySlug.get(client.slug);
      const cells: (string | number)[] = [
        client.slug,
        client.name,
        s?.views ?? 0,
        s ? totalClicks(s) : 0,
        ...[...TRACK_TARGETS, ...LINK_KEYS].map((key) =>
          s ? clicksOf(s, key) : 0,
        ),
      ];
      rows.push(cells.map(cell).join(","));
    }
    // UTF-8 BOM so Excel shows Arabic names correctly.
    const body = "\uFEFF" + rows.join("\r\n") + "\r\n";
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="taplink-dz-stats-${dayKey()}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("CSV export error:", err);
    return new Response("Export failed", { status: 500 });
  }
}
