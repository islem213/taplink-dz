import { cache } from "react";
import { randomBytes } from "node:crypto";
import { normalizeCustomUrl } from "./format";
import { deleteJson, getJson, listJson, putJson } from "./storage";
import { themeOf } from "./theme";
import { MAX_CUSTOM_LINKS, MAX_LINK_LABEL, type Client, type ClientLink } from "./client-types";

export type { Client, ClientLink } from "./client-types";
export { MAX_CUSTOM_LINKS, MAX_LINK_LABEL } from "./client-types";

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "edit",
  "login",
  "logout",
  "new",
  "qr",
  "vcard",
  "files",
  "uploads",
  "icon.svg",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "privacy",
  "terms",
  "opengraph-image",
]);

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

export function isValidSlug(slug: string): boolean {
  return (
    typeof slug === "string" &&
    slug.length >= 2 &&
    slug.length <= 40 &&
    SLUG_RE.test(slug) &&
    !RESERVED_SLUGS.has(slug)
  );
}

/** Latin part of a name -> slug. Returns "" for non-Latin names. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['\"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

export function randomSlug(): string {
  return "card-" + randomBytes(3).toString("hex");
}

function clientKey(slug: string): string {
  return "clients/" + slug;
}

export function normalizeLinks(raw: unknown): ClientLink[] {
  if (!Array.isArray(raw)) return [];
  const out: ClientLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const label = typeof row.label === "string" ? row.label.trim().slice(0, MAX_LINK_LABEL) : "";
    const url = typeof row.url === "string" ? normalizeCustomUrl(row.url.slice(0, 400)) : "";
    if (!label || !url) continue;
    out.push({ label, url });
    if (out.length >= MAX_CUSTOM_LINKS) break;
  }
  return out;
}

function normalize(c: Partial<Client>): Client {
  return {
    slug: c.slug ?? "",
    name: c.name ?? "",
    jobTitle: c.jobTitle ?? "",
    bio: c.bio ?? "",
    avatarUrl: c.avatarUrl ?? "",
    coverUrl: c.coverUrl ?? "",
    theme: themeOf(c.theme),
    whatsapp: c.whatsapp ?? "",
    waMessage: c.waMessage ?? "",
    phone: c.phone ?? "",
    linkedin: c.linkedin ?? "",
    facebook: c.facebook ?? "",
    instagram: c.instagram ?? "",
    location: c.location ?? "",
    links: normalizeLinks(c.links),
    noindex: c.noindex === true,
    createdAt: c.createdAt ?? "",
    updatedAt: c.updatedAt ?? "",
  };
}

export const getClient = cache(async (slug: string): Promise<Client | null> => {
  if (!isValidSlug(slug)) return null;
  const data = await getJson<Partial<Client>>(clientKey(slug));
  if (!data || data.slug !== slug) return null;
  return normalize(data);
});

export async function listClients(): Promise<Client[]> {
  const rows = await listJson<Partial<Client>>("clients/");
  return rows
    .map(normalize)
    .filter((c) => isValidSlug(c.slug))
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export async function saveClient(client: Client): Promise<void> {
  await putJson(clientKey(client.slug), client);
}

export async function removeClient(slug: string): Promise<void> {
  await deleteJson(clientKey(slug));
}
