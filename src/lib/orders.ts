import { randomBytes } from "node:crypto";
import { normalizePhone, waDigits } from "./format";
import { isLang, type Lang } from "./i18n";
import { deleteJson, getJson, listJson, putJson } from "./storage";

export type OrderStatus = "new" | "done";

export type Order = {
  id: string;
  name: string;
  phone: string;
  city: string;
  lang: Lang;
  status: OrderStatus;
  /** Page created from this order, when any. */
  clientSlug: string;
  createdAt: string;
};

const ID_RE = /^[a-z0-9-]{4,40}$/;
const MAX_ORDERS = 2000;

export function isValidOrderId(id: string): boolean {
  return typeof id === "string" && ID_RE.test(id);
}

function orderKey(id: string): string {
  return "orders/" + id;
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function normalizeOrder(raw: unknown): Order | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const id = str(row.id, 40).toLowerCase();
  const name = str(row.name, 80);
  if (!isValidOrderId(id) || !name) return null;
  const phone = normalizePhone(str(row.phone, 30));
  const createdAt = str(row.createdAt, 40);
  return {
    id,
    name,
    phone,
    city: str(row.city, 80),
    lang: isLang(row.lang) ? row.lang : "ar",
    status: row.status === "done" ? "done" : "new",
    clientSlug: str(row.clientSlug, 60),
    createdAt:
      createdAt && !Number.isNaN(Date.parse(createdAt))
        ? createdAt
        : new Date().toISOString(),
  };
}

function newOrderId(): string {
  return (
    Date.now().toString(36) + "-" + randomBytes(4).toString("hex")
  ).toLowerCase();
}

export type NewOrderInput = {
  name: string;
  phone: string;
  city?: string;
  lang?: Lang;
};

/** Validates and stores one order request. Returns null when the input is bad. */
export async function createOrder(input: NewOrderInput): Promise<Order | null> {
  const name = str(input.name, 80);
  const phone = normalizePhone(str(input.phone, 30));
  if (!name || waDigits(phone).length < 9) return null;
  const order: Order = {
    id: newOrderId(),
    name,
    phone,
    city: str(input.city, 80),
    lang: isLang(input.lang) ? input.lang : "ar",
    status: "new",
    clientSlug: "",
    createdAt: new Date().toISOString(),
  };
  await putJson(orderKey(order.id), order);
  return order;
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!isValidOrderId(id)) return null;
  return normalizeOrder(await getJson<unknown>(orderKey(id)));
}

export async function listOrders(): Promise<Order[]> {
  const rows = await listJson<unknown>("orders/");
  const out: Order[] = [];
  for (const row of rows) {
    const order = normalizeOrder(row);
    if (order) out.push(order);
  }
  out.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return out.slice(0, MAX_ORDERS);
}

export async function updateOrder(
  id: string,
  patch: Partial<Pick<Order, "status" | "clientSlug">>,
): Promise<Order | null> {
  const order = await getOrder(id);
  if (!order) return null;
  const next: Order = {
    ...order,
    status: patch.status === "done" ? "done" : patch.status === "new" ? "new" : order.status,
    clientSlug:
      typeof patch.clientSlug === "string"
        ? patch.clientSlug.slice(0, 60)
        : order.clientSlug,
  };
  await putJson(orderKey(next.id), next);
  return next;
}

export async function removeOrder(id: string): Promise<void> {
  if (!isValidOrderId(id)) return;
  await deleteJson(orderKey(id));
}
