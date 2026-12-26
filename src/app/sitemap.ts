import type { MetadataRoute } from "next";
import { listClients } from "@/lib/clients";
import { siteBaseUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Public page list for Google: home, legal pages, and indexable client pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteBaseUrl();
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const clients = await listClients();
    for (const client of clients) {
      if (client.noindex) continue;
      const updated = Date.parse(client.updatedAt);
      entries.push({
        url: `${base}/${client.slug}`,
        lastModified: Number.isNaN(updated) ? now : new Date(updated),
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  } catch (err) {
    console.error("Sitemap error:", err);
  }
  return entries;
}
