import { isAdmin } from "@/lib/auth";
import { buildBackup } from "@/lib/backup";
import { listClients } from "@/lib/clients";
import { listStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    const [clients, stats] = await Promise.all([listClients(), listStats()]);
    const slugs = new Set(clients.map((c) => c.slug));
    const backup = buildBackup(
      clients,
      stats.filter((s) => slugs.has(s.slug)),
    );
    const date = new Date().toISOString().slice(0, 10);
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
