import { buildBackup, type BackupFile } from "./backup";
import { listClients } from "./clients";
import { dayKey, listStats, shiftDayKey } from "./stats";
import { deleteJson, getJson, listKeys, putJson } from "./storage";

const KEEP_AUTO_BACKUPS = 14;

export type AutoBackupResult = {
  exportedAt: string;
  clients: number;
  stats: number;
  date: string;
};

/** Writes a backup of all pages and stats into storage. Used by the daily cron. */
export async function createAutoBackup(): Promise<AutoBackupResult> {
  const [clients, stats] = await Promise.all([listClients(), listStats()]);
  const slugs = new Set(clients.map((c) => c.slug));
  const backup = buildBackup(
    clients,
    stats.filter((s) => slugs.has(s.slug)),
  );
  const date = dayKey();
  await putJson("backups/latest", backup);
  await putJson("backups/daily-" + date, backup);

  // Remove daily copies older than two weeks.
  const cutoff = shiftDayKey(date, -KEEP_AUTO_BACKUPS);
  for (const name of await listKeys("backups/")) {
    const oldDate = name.startsWith("daily-") ? name.slice(6) : "";
    if (oldDate && oldDate < cutoff) {
      await deleteJson("backups/" + name).catch(() => {});
    }
  }

  return {
    exportedAt: backup.exportedAt,
    clients: clients.length,
    stats: backup.stats.length,
    date,
  };
}

/** Saves the current data before a backup import, so the admin can undo it. */
export async function createPreImportSnapshot(): Promise<void> {
  const [clients, stats] = await Promise.all([listClients(), listStats()]);
  const slugs = new Set(clients.map((c) => c.slug));
  const backup = buildBackup(
    clients,
    stats.filter((s) => slugs.has(s.slug)),
  );
  await putJson("backups/pre-import", backup);
}

/** True when a pre-import copy exists in storage. */
export async function hasPreImportSnapshot(): Promise<boolean> {
  try {
    return (await listKeys("backups/")).includes("pre-import");
  } catch {
    return false;
  }
}

/** Pre-import copy, or null when none exists yet. */
export async function lastPreImportSnapshot(): Promise<BackupFile | null> {
  try {
    return await getJson<BackupFile>("backups/pre-import");
  } catch {
    return null;
  }
}

/** Latest automatic backup, or null when none exists yet. */
export async function lastAutoBackup(): Promise<BackupFile | null> {
  try {
    return await getJson<BackupFile>("backups/latest");
  } catch {
    return null;
  }
}
