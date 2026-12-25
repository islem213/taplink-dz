import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "taplink_admin";
const SESSION_DAYS = 30;
const DEV_FALLBACK_SECRET = "taplink-dz-dev-secret";

/** True when ADMIN_PASSWORD is not set and the default password is active. */
export function usingDefaultPassword(): boolean {
  return !process.env.ADMIN_PASSWORD;
}

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "admin";
}

function secret(): string {
  return (
    process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || DEV_FALLBACK_SECRET
  );
}

function hmac(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: string): boolean {
  return safeEqual(input, adminPassword());
}

export async function createAdminSession(): Promise<void> {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const value = `${expires}.${hmac("admin-session:" + expires)}`;
  const store = await cookies();
  store.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return false;
  const dot = raw.indexOf(".");
  if (dot < 1) return false;
  const expires = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const time = Number(expires);
  if (!Number.isFinite(time) || time < Date.now()) return false;
  return safeEqual(sig, hmac("admin-session:" + expires));
}

/** Stable private token for a client's self-edit link. Derived, never stored. */
export function editTokenFor(slug: string): string {
  return hmac("edit:" + slug).slice(0, 20);
}

export function isValidEditToken(
  slug: string,
  token: string | null | undefined,
): boolean {
  if (!token) return false;
  return safeEqual(token, editTokenFor(slug));
}
