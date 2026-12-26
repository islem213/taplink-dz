import { persistentLimits } from "./ratelimit";
import { pingStorage } from "./storage";

export type CheckStatus = "ok" | "warn" | "error";

export type SystemReport = {
  /** "blob" = Vercel Blob, "local" = .data folder, "none" = Vercel without Blob. */
  storage: "blob" | "local" | "none";
  defaultPassword: boolean;
  sessionSecret: boolean;
  siteUrl: string;
  cronSecret: boolean;
  contactWhatsApp: boolean;
  persistentLimit: boolean;
};

/** Reads the current settings. Secret values are never returned. */
export function systemReport(): SystemReport {
  const hasBlob = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
  );
  const storage: SystemReport["storage"] = hasBlob
    ? "blob"
    : process.env.VERCEL
      ? "none"
      : "local";
  return {
    storage,
    defaultPassword: !process.env.ADMIN_PASSWORD,
    sessionSecret: Boolean(process.env.SESSION_SECRET),
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, ""),
    cronSecret: Boolean(process.env.CRON_SECRET),
    contactWhatsApp: Boolean((process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "").trim()),
    persistentLimit: persistentLimits(),
  };
}

/** Writes a small file to storage and reads it back. Throws on failure. */
export async function checkStorageWrite(): Promise<void> {
  await pingStorage();
}
