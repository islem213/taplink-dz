import Link from "next/link";
import type { Metadata } from "next";
import OrderButtons from "@/components/order-buttons";
import { ContactIcon, PhoneIcon, PlusIcon, WhatsAppIcon } from "@/components/icons";
import { btnGhostSm, btnPrimarySm, cardClass } from "@/components/ui";
import { formatDateTime, telLink, waDigits, waLink } from "@/lib/format";
import { fmt, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { cardOrderMessage } from "@/lib/order";
import { listOrders, type Order } from "@/lib/orders";

export async function generateMetadata(): Promise<Metadata> {
  const d = getDict(await getLang());
  return { title: d.aoMetaTitle };
}

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const lang = await getLang();
  const d = getDict(lang);

  let orders: Order[] = [];
  let loadError = "";
  try {
    orders = await listOrders();
  } catch (err) {
    console.error("listOrders error:", err);
    loadError = d.aoLoadError;
  }

  const newCount = orders.filter((o) => o.status === "new").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ContactIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{d.aoTitle}</h1>
            <p className="mt-1 text-sm text-slate-500">{d.aoSub}</p>
          </div>
        </div>
        {newCount > 0 && (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800">
            {fmt(d.aoCount, { n: newCount })}
          </span>
        )}
      </div>

      {loadError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold leading-7 text-red-700">
          {loadError}
        </div>
      ) : orders.length === 0 ? (
        <div className={`${cardClass} flex flex-col items-center gap-3 px-6 py-14 text-center`}>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ContactIcon className="h-7 w-7" />
          </span>
          <p className="max-w-sm text-sm leading-7 text-slate-500">{d.aoEmpty}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {orders.map((order) => {
            const digits = waDigits(order.phone);
            const waHref = digits
              ? waLink(
                  digits,
                  fmt(d.aoWaGreeting, { name: order.name }) +
                    "\n" +
                    cardOrderMessage(lang),
                )
              : "";
            return (
              <article
                key={order.id}
                className={`${cardClass} flex flex-col gap-4 p-4 sm:p-5`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 dir="auto" className="break-words text-[15px] font-extrabold text-slate-900">
                        {order.name}
                      </h2>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${
                          order.status === "new"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {order.status === "new" ? d.aoNew : d.aoDone}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      {formatDateTime(order.createdAt, lang)}
                    </p>
                  </div>
                  <OrderButtons
                    id={order.id}
                    name={order.name}
                    status={order.status}
                    lang={lang}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span dir="ltr" className="font-bold text-slate-800">
                    {order.phone}
                  </span>
                  {order.city && (
                    <span dir="auto" className="text-slate-500">
                      {order.city}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-[13px] font-bold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-[#1fb958]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      {d.aoWhatsApp}
                    </a>
                  )}
                  {order.phone && (
                    <a href={telLink(order.phone)} className={btnGhostSm}>
                      <PhoneIcon className="h-4 w-4" />
                      {d.aoCall}
                    </a>
                  )}
                  {order.clientSlug ? (
                    <Link
                      href={`/admin/${order.clientSlug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[13px] font-bold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      {fmt(d.aoConverted, { slug: order.clientSlug })}
                    </Link>
                  ) : (
                    <Link
                      href={`/admin/new?order=${order.id}`}
                      title={d.aoCreateHint}
                      className={btnPrimarySm}
                    >
                      <PlusIcon className="h-4 w-4" />
                      {d.aoCreate}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
