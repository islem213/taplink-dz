import { createAutoBackup } from "@/lib/autobackup";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json(
      { ok: false, error: "CRON_SECRET is not set" },
      { status: 503 },
    );
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  try {
    const result = await createAutoBackup();
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error("Cron backup error:", err);
    return Response.json({ ok: false }, { status: 500 });
  }
}
