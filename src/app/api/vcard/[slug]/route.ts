import { getClient } from "@/lib/clients";
import { buildVCard } from "@/lib/vcard";
import { resolveRedirect } from "@/lib/redirects";
import { siteOrigin } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const client = await getClient(slug);
  if (!client) {
    const target = await resolveRedirect(slug).catch(() => null);
    if (target) {
      return Response.redirect(`${siteOrigin(request)}/api/vcard/${target}`, 307);
    }
    return new Response("Not found", { status: 404 });
  }
  const body = buildVCard(client, siteOrigin(request));
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${client.slug}.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
