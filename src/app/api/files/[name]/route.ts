import { readLocalUpload } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Serves locally stored uploads (development only; production uses Vercel Blob URLs). */
export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  const file = await readLocalUpload(name);
  if (!file) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(new Uint8Array(file.data), {
    status: 200,
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
