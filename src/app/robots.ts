import type { MetadataRoute } from "next";
import { siteBaseUrl } from "@/lib/site";

/** Private areas (admin, edit links, API and QR images) must not be crawled. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/edit/", "/api/"],
      },
    ],
    sitemap: `${siteBaseUrl()}/sitemap.xml`,
  };
}
