import { isAdmin } from "@/lib/auth";
import { lastPreImportSnapshot } from "@/lib/autobackup";
import { buildBackup } from "@/lib/backup";
import { listClients } from "@/lib/clients";
import { listStats } from "@/lib/stats";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }
  const date = new Date().toISOString().slice(0, 10);
  const source = new URL(request.url).searchParams.get("source");
  try {
    if (source === "pre-import") {
      const snapshot = await lastPreImportSnapshot();
      if (!snapshot) {
        return new Response("Not found", { status: 404 });
      }
      return new Response(JSON.stringify(snapshot, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="taplink-dz-before-import-${date}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }
    const [clients, stats] = await Promise.all([listClients(), listStats()]);
    const slugs = new Set(clients.map((c) => c.slug));
    const backup = buildBackup(
      clients,
      stats.filter((s) => slugs.has(s.slug)),
    );
    return new Response(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="taplink-dz-backup-${date}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Backup export error:", err);
    return new Response("تعذر إنشاء النسخة الاحتياطية.", { status: 500 });
  }
}
