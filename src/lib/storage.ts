import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { del, list, put } from "@vercel/blob";

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const localRoot = path.join(process.cwd(), ".data");

function isBlobMode(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

/**
 * "blob"  -> Vercel Blob (production on Vercel, or when a token is set).
 * "local" -> files inside .<project>/.data (development only).
 */
function storageMode(): "blob" | "local" {
  if (isBlobMode()) return "blob";
  if (process.env.VERCEL) throw new Error("STORAGE_NOT_CONFIGURED");
  return "local";
}

type BlobItem = { url: string; pathname: string; uploadedAt: Date };

async function listAll(prefix: string): Promise<BlobItem[]> {
  const items: BlobItem[] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await list({ prefix, cursor, limit: 1000 });
    for (const b of page.blobs) {
      items.push({ url: b.url, pathname: b.pathname, uploadedAt: b.uploadedAt });
    }
    if (!page.hasMore || !page.cursor) break;
    cursor = page.cursor;
  }
  return items;
}

/* ------------------------------ JSON records ------------------------------ */
/* A key looks like "clients/<slug>".
   Local: .data/clients/<slug>.json
   Blob : clients/<slug>/<unique>.json (newest version wins, older ones deleted)
   Versioned paths keep every read on an immutable URL, so edits show at once. */

export async function putJson(key: string, data: unknown): Promise<void> {
  const mode = storageMode();
  const body = JSON.stringify(data);
  if (mode === "local") {
    const file = path.join(localRoot, key + ".json");
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body, "utf8");
    return;
  }
  const prefix = key + "/";
  const previous = await listAll(prefix);
  const pathname = `${prefix}${Date.now()}-${randomBytes(4).toString("hex")}.json`;
  await put(pathname, body, {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  if (previous.length > 0) {
    await del(previous.map((b) => b.url)).catch(() => {});
  }
}

export async function getJson<T>(key: string): Promise<T | null> {
  const mode = storageMode();
  if (mode === "local") {
    try {
      const raw = await fs.readFile(path.join(localRoot, key + ".json"), "utf8");
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
  const blobs = await listAll(key + "/");
  if (blobs.length === 0) return null;
  blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
  const res = await fetch(blobs[0].url, { cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

/** prefixKey looks like "clients/". Returns one (newest) record per group. */
export async function listJson<T>(prefixKey: string): Promise<T[]> {
  const mode = storageMode();
  if (mode === "local") {
    const dir = path.join(localRoot, prefixKey);
    let names: string[] = [];
    try {
      names = (await fs.readdir(dir)).filter((n) => n.endsWith(".json"));
    } catch {
      return [];
    }
    const out: T[] = [];
    for (const n of names) {
      try {
        out.push(JSON.parse(await fs.readFile(path.join(dir, n), "utf8")) as T);
      } catch {
        /* ignore a broken file */
      }
    }
    return out;
  }
  const blobs = await listAll(prefixKey);
  const newest = new Map<string, { url: string; time: number }>();
  for (const b of blobs) {
    if (!b.pathname.endsWith(".json")) continue;
    const rest = b.pathname.slice(prefixKey.length);
    const group = rest.split("/")[0];
    if (!group) continue;
    const time = +new Date(b.uploadedAt);
    const prev = newest.get(group);
    if (!prev || time > prev.time) newest.set(group, { url: b.url, time });
  }
  const records = await Promise.all(
    [...newest.values()].map(async ({ url }): Promise<T | null> => {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return null;
        return (await res.json()) as T;
      } catch {
        return null;
      }
    }),
  );
  const out: T[] = [];
  for (const record of records) {
    if (record !== null) out.push(record);
  }
  return out;
}

/** Group names under a prefix key, e.g. "backups/" -> ["latest", "daily-2026-12-24"]. */
export async function listKeys(prefixKey: string): Promise<string[]> {
  const mode = storageMode();
  if (mode === "local") {
    try {
      return (await fs.readdir(path.join(localRoot, prefixKey)))
        .filter((name) => name.endsWith(".json"))
        .map((name) => name.slice(0, -5));
    } catch {
      return [];
    }
  }
  const groups = new Set<string>();
  for (const blob of await listAll(prefixKey)) {
    if (!blob.pathname.endsWith(".json")) continue;
    const group = blob.pathname.slice(prefixKey.length).split("/")[0];
    if (group) groups.add(group);
  }
  return [...groups];
}

export async function deleteJson(key: string): Promise<void> {
  const mode = storageMode();
  if (mode === "local") {
    await fs.rm(path.join(localRoot, key + ".json"), { force: true });
    return;
  }
  const blobs = await listAll(key + "/");
  if (blobs.length > 0) {
    await del(blobs.map((b) => b.url)).catch(() => {});
  }
}

/* --------------------------------- Images --------------------------------- */

export async function putImage(file: File, slug: string): Promise<string> {
  const mode = storageMode();
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("UNSUPPORTED_IMAGE");
  const name = `${slug}-${Date.now().toString(36)}-${randomBytes(3).toString("hex")}.${ext}`;
  if (mode === "local") {
    const dir = path.join(localRoot, "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    return `/api/files/${name}`;
  }
  const blob = await put(`uploads/${name}`, file, {
    access: "public",
    addRandomSuffix: false,
    contentType: file.type,
    cacheControlMaxAge: 31536000,
  });
  return blob.url;
}

export async function deleteImage(url: string): Promise<void> {
  if (!url) return;
  if (url.startsWith("/api/files/")) {
    const name = path.basename(url.slice("/api/files/".length));
    await fs.rm(path.join(localRoot, "uploads", name), { force: true });
    return;
  }
  if (url.includes(".blob.vercel-storage.com") && isBlobMode()) {
    await del(url);
  }
}

/** Writes a tiny file and reads it back. Throws on any storage failure. */
export async function pingStorage(): Promise<void> {
  const mode = storageMode();
  const stamp = `${Date.now()}-${randomBytes(4).toString("hex")}`;
  if (mode === "local") {
    const dir = path.join(localRoot, "system");
    await fs.mkdir(dir, { recursive: true });
    const file = path.join(dir, "ping.json");
    await fs.writeFile(file, JSON.stringify({ stamp }), "utf8");
    const raw = await fs.readFile(file, "utf8");
    if (JSON.parse(raw).stamp !== stamp) throw new Error("PING_MISMATCH");
    return;
  }
  const blob = await put(`system/ping-${stamp}.json`, JSON.stringify({ stamp }), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
  try {
    const res = await fetch(blob.url, { cache: "no-store" });
    if (!res.ok) throw new Error("PING_READ_FAILED");
    const data = (await res.json()) as { stamp?: string };
    if (data?.stamp !== stamp) throw new Error("PING_MISMATCH");
  } finally {
    await del(blob.url).catch(() => {});
  }
}

export async function readLocalUpload(
  name: string,
): Promise<{ data: Buffer; type: string } | null> {
  if (!name || path.basename(name) !== name) return null;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const entry = Object.entries(IMAGE_TYPES).find(([, e]) => e === ext);
  if (!entry) return null;
  try {
    const data = await fs.readFile(path.join(localRoot, "uploads", name));
    return { data, type: entry[0] };
  } catch {
    return null;
  }
}
