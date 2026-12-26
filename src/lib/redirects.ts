import { isValidSlug } from "./clients";
import { getJson, putJson } from "./storage";

/**
 * Old slugs of renamed pages -> current slug.
 * Keeps printed links and QR codes working after a rename.
 * Stored as one JSON record: "redirects/index".
 */
const KEY = "redirects/index";

async function readMap(): Promise<Record<string, string>> {
  const raw = await getJson<Record<string, string>>(KEY).catch(() => null);
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [from, to] of Object.entries(raw)) {
    if (isValidSlug(from) && typeof to === "string" && isValidSlug(to) && from !== to) {
      out[from] = to;
    }
  }
  return out;
}

/** After a rename: oldSlug now points to newSlug. */
export async function saveRedirect(oldSlug: string, newSlug: string): Promise<void> {
  if (oldSlug === newSlug) return;
  if (!isValidSlug(oldSlug) || !isValidSlug(newSlug)) return;
  const map = await readMap();
  // Re-point older redirects that ended at oldSlug.
  for (const from of Object.keys(map)) {
    if (map[from] === oldSlug) map[from] = newSlug;
  }
  // newSlug is a live page now: it must not redirect anywhere.
  delete map[newSlug];
  map[oldSlug] = newSlug;
  await putJson(KEY, map);
}

/** A new page uses this slug: remove any redirect from it. */
export async function clearRedirect(slug: string): Promise<void> {
  const map = await readMap();
  if (!(slug in map)) return;
  delete map[slug];
  await putJson(KEY, map);
}

/** The page was deleted: remove redirects that point to it. */
export async function removeRedirectsTo(slug: string): Promise<void> {
  const map = await readMap();
  let changed = false;
  for (const from of Object.keys(map)) {
    if (map[from] === slug) {
      delete map[from];
      changed = true;
    }
  }
  if (changed) await putJson(KEY, map);
}

/** Current slug for an old slug, or null when there is no redirect. */
export async function resolveRedirect(slug: string): Promise<string | null> {
  if (!isValidSlug(slug)) return null;
  const map = await readMap();
  let target = map[slug];
  for (let i = 0; i < 3 && target && map[target]; i++) {
    target = map[target];
  }
  if (!target || target === slug) return null;
  return target;
}
