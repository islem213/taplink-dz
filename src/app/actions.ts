"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkPassword,
  createAdminSession,
  destroyAdminSession,
  isAdmin,
  isValidEditToken,
} from "@/lib/auth";
import {
  getClient,
  isValidSlug,
  listClients,
  normalizeLinks,
  randomSlug,
  removeClient,
  saveClient,
  slugify,
  type Client,
  type ClientLink,
} from "@/lib/clients";
import {
  normalizePhone,
  normalizeSocial,
  waDigits,
} from "@/lib/format";
import { MAX_IMAGE_BYTES, type FormState } from "@/lib/form";
import { getDict, isLang, type Dict, type Lang } from "@/lib/i18n";
import { clientIp, clearLimit, hitLimit } from "@/lib/ratelimit";
import { IMAGE_TYPES, deleteImage, putImage } from "@/lib/storage";
import { removeStats, renameStats, saveStats } from "@/lib/stats";
import { MAX_BACKUP_BYTES, parseBackup } from "@/lib/backup";
import { themeOf } from "@/lib/theme";

function field(fd: FormData, name: string, max = 500): string {
  const value = fd.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function langOf(fd: FormData): Lang {
  const value = field(fd, "lang", 5);
  return isLang(value) ? value : "ar";
}

function revalidateAll(slug: string) {
  revalidatePath("/" + slug);
  revalidatePath("/admin");
  revalidatePath("/admin/" + slug);
  revalidatePath("/edit/" + slug);
}

function friendlyError(err: unknown, d: Dict): string {
  const msg = err instanceof Error ? err.message : "";
  if (msg !== "STORAGE_NOT_CONFIGURED" && msg !== "UNSUPPORTED_IMAGE") {
    console.error("Action error:", err);
  }
  if (msg === "STORAGE_NOT_CONFIGURED") return d.acStorage;
  if (msg === "UNSUPPORTED_IMAGE") return d.acImageFormat;
  const blob = msg.toLowerCase();
  if (blob.includes("private store") || blob.includes("private access")) {
    return d.acPrivateStore;
  }
  if (blob.includes("oidc is enabled for this project, but not for the")) {
    return d.acOidc;
  }
  if (
    blob.includes("no blob credentials") ||
    blob.includes("access denied") ||
    blob.includes("forbidden") ||
    blob.includes("store not found")
  ) {
    return d.acBlobAuth;
  }
  return d.acGeneric;
}

/** Old slug of a renamed page. Only an admin can rename a page. */
function sourceSlugFor(
  admin: boolean,
  slug: string,
  fd: FormData,
  mode: "create" | "edit",
): { slug: string; invalid?: boolean } {
  if (mode !== "edit" || !admin) return { slug };
  const original = field(fd, "originalSlug", 60).toLowerCase();
  if (!original || original === slug) return { slug };
  if (!isValidSlug(original)) return { slug, invalid: true };
  return { slug: original };
}

function parseLinks(fd: FormData): ClientLink[] {
  const labels = fd.getAll("linkLabel");
  const urls = fd.getAll("linkUrl");
  return normalizeLinks(labels.map((label, i) => ({ label, url: urls[i] })));
}

export async function saveClientAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const d = getDict(langOf(fd));
  const mode = field(fd, "mode", 10) === "create" ? "create" : "edit";
  const admin = await isAdmin();
  let slug = field(fd, "slug", 60).toLowerCase();

  if (mode === "create") {
    if (!admin) return { error: d.acUnauthorized };
    if (!slug) slug = slugify(field(fd, "name", 120)) || randomSlug();
    if (!isValidSlug(slug)) return { error: d.acInvalidSlug };
  } else {
    if (!admin && !isValidEditToken(slug, field(fd, "token", 100))) {
      return { error: d.acInvalidToken };
    }
    if (!isValidSlug(slug)) return { error: d.acNotFound };
  }

  const name = field(fd, "name", 120);
  const jobTitle = field(fd, "jobTitle", 120);
  if (!name) return { error: d.acNameRequired };
  if (!jobTitle) return { error: d.acJobRequired };

  let created = false;
  let renamedFrom = "";
  try {
    const source = sourceSlugFor(admin, slug, fd, mode);
    if (source.invalid) return { error: d.acNotFound };
    const oldSlug = source.slug;
    const existing = mode === "edit" ? await getClient(oldSlug) : null;
    if (mode === "edit" && !existing) return { error: d.acNotFound };
    const changingSlug = mode === "edit" && oldSlug !== slug;
    if ((mode === "create" || changingSlug) && (await getClient(slug))) {
      return { error: d.acDupSlug };
    }

    let avatarUrl = existing?.avatarUrl ?? "";
    let coverUrl = existing?.coverUrl ?? "";

    if (field(fd, "removeAvatar", 2) === "1" && avatarUrl) {
      await deleteImage(avatarUrl).catch(() => {});
      avatarUrl = "";
    }
    if (field(fd, "removeCover", 2) === "1" && coverUrl) {
      await deleteImage(coverUrl).catch(() => {});
      coverUrl = "";
    }

    const avatarFile = fd.get("avatar");
    if (avatarFile instanceof File && avatarFile.size > 0) {
      if (avatarFile.size > MAX_IMAGE_BYTES) return { error: d.acImageSize };
      if (!IMAGE_TYPES[avatarFile.type]) return { error: d.acImageFormat };
      const newUrl = await putImage(avatarFile, slug);
      if (avatarUrl) await deleteImage(avatarUrl).catch(() => {});
      avatarUrl = newUrl;
    }

    const coverFile = fd.get("cover");
    if (coverFile instanceof File && coverFile.size > 0) {
      if (coverFile.size > MAX_IMAGE_BYTES) return { error: d.acImageSize };
      if (!IMAGE_TYPES[coverFile.type]) return { error: d.acImageFormat };
      const newUrl = await putImage(coverFile, `${slug}-cover`);
      if (coverUrl) await deleteImage(coverUrl).catch(() => {});
      coverUrl = newUrl;
    }

    const now = new Date().toISOString();
    const client: Client = {
      slug,
      name,
      jobTitle,
      bio: field(fd, "bio", 800),
      avatarUrl,
      coverUrl,
      theme: themeOf(field(fd, "theme", 20)),
      whatsapp: waDigits(field(fd, "whatsapp", 40)),
      waMessage: field(fd, "waMessage", 200),
      phone: normalizePhone(field(fd, "phone", 40)),
      linkedin: normalizeSocial(field(fd, "linkedin", 300), "https://www.linkedin.com/in"),
      facebook: normalizeSocial(field(fd, "facebook", 300), "https://www.facebook.com"),
      instagram: normalizeSocial(field(fd, "instagram", 300), "https://www.instagram.com"),
      location: field(fd, "location", 300),
      links: parseLinks(fd),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    await saveClient(client);
    if (changingSlug) {
      await removeClient(oldSlug);
      await renameStats(oldSlug, slug).catch(() => {});
      renamedFrom = oldSlug;
      revalidateAll(oldSlug);
    }
    created = mode === "create";
  } catch (err) {
    return { error: friendlyError(err, d) };
  }

  revalidateAll(slug);
  if (created) redirect(`/admin/${slug}?created=1`);
  if (renamedFrom) redirect(`/admin/${slug}?renamed=1`);
  return { ok: true, message: d.saved };
}

export async function importBackupAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const d = getDict(langOf(fd));
  if (!(await isAdmin())) return { error: d.acUnauthorized };

  const file = fd.get("backup");
  if (!(file instanceof File) || file.size === 0) {
    return { error: d.acBackupEmptyFile };
  }
  if (file.size > MAX_BACKUP_BYTES) {
    return { error: d.acBackupTooBig };
  }

  let text = "";
  try {
    text = await file.text();
  } catch {
    return { error: d.acBackupRead };
  }

  const parsed = parseBackup(text);
  if (parsed.error) return { error: parsed.error };
  if (parsed.clients.length === 0) {
    return { error: parsed.skipped > 0 ? d.acBackupNoValid : d.acBackupNoClients };
  }

  let added = 0;
  let updated = 0;
  let statsRestored = 0;
  const savedSlugs = new Set<string>();
  try {
    for (const client of parsed.clients) {
      const existing = await getClient(client.slug);
      const now = new Date().toISOString();
      const next: Client = {
        ...client,
        // Keep the current pictures when the backup file has none.
        avatarUrl: client.avatarUrl || existing?.avatarUrl || "",
        coverUrl: client.coverUrl || existing?.coverUrl || "",
        createdAt: existing?.createdAt || client.createdAt || now,
        updatedAt: now,
      };
      await saveClient(next);
      savedSlugs.add(client.slug);
      if (existing) updated += 1;
      else added += 1;
    }

    const existingSlugs = new Set((await listClients()).map((c) => c.slug));
    for (const stats of parsed.stats) {
      // Restore stats only for pages that exist after this import.
      if (!savedSlugs.has(stats.slug) && !existingSlugs.has(stats.slug)) continue;
      await saveStats(stats);
      statsRestored += 1;
    }
  } catch (err) {
    return { error: friendlyError(err, d) };
  }

  revalidatePath("/admin");
  const statsNote =
    statsRestored > 0 ? d.acBackupStats.replace("{n}", String(statsRestored)) : "";
  const skippedNote =
    parsed.skipped > 0 ? d.acBackupSkipped.replace("{n}", String(parsed.skipped)) : "";
  const message = d.acBackupResult
    .replace("{added}", String(added))
    .replace("{updated}", String(updated))
    .replace("{stats}", statsNote)
    .replace("{skipped}", skippedNote);
  return { ok: true, message };
}

export async function loginAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const d = getDict(langOf(fd));
  const ip = clientIp(await headers());
  const key = `login:${ip}`;
  const limit = hitLimit(key, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    const min = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { error: d.lgLocked.replace("{min}", String(min)) };
  }
  const password = String(fd.get("password") ?? "");
  if (!checkPassword(password)) return { error: d.lgWrong };
  clearLimit(key);
  await createAdminSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

export async function deleteClientAction(fd: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
  const slug = field(fd, "slug", 60);
  if (isValidSlug(slug)) {
    try {
      const existing = await getClient(slug);
      if (existing?.avatarUrl) await deleteImage(existing.avatarUrl).catch(() => {});
      if (existing?.coverUrl) await deleteImage(existing.coverUrl).catch(() => {});
      await removeClient(slug);
      await removeStats(slug).catch(() => {});
      revalidatePath("/admin");
      revalidatePath("/" + slug);
    } catch (err) {
      console.error("Delete error:", err);
    }
  }
  redirect("/admin");
}
