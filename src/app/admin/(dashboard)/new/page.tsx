import type { Metadata } from "next";
import ClientForm from "@/components/client-form";
import { listClients } from "@/lib/clients";
import { waDigits } from "@/lib/format";
import { fmt, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getOrder } from "@/lib/orders";
import { TEMPLATES } from "@/lib/templates";

export async function generateMetadata(): Promise<Metadata> {
  const d = getDict(await getLang());
  return { title: d.npMetaTitle };
}

type Props = {
  searchParams: Promise<{ order?: string | string[] }>;
};

export default async function NewClientPage({ searchParams }: Props) {
  const query = await searchParams;
  const lang = await getLang();
  const d = getDict(lang);
  const orderId = typeof query.order === "string" ? query.order : "";
  const order = orderId ? await getOrder(orderId).catch(() => null) : null;
  const prefill = order
    ? {
        name: order.name,
        whatsapp: waDigits(order.phone),
        phone: order.phone,
        location: order.city,
      }
    : undefined;

  let takenSlugs: string[] = [];
  try {
    takenSlugs = (await listClients()).map((c) => c.slug);
  } catch (err) {
    console.error("listClients error:", err);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">{d.npTitle}</h1>
        <p className="mt-1 text-sm leading-6 text-slate-500">{d.npText}</p>
      </div>
      {order && (
        <p className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold leading-6 text-emerald-800">
          {fmt(d.npFromOrder, { name: order.name })}
        </p>
      )}
      <ClientForm
        mode="create"
        takenSlugs={takenSlugs}
        lang={lang}
        templates={TEMPLATES}
        prefill={prefill}
        orderId={order?.id}
        cancelHref="/admin"
        submitLabel={d.npSubmit}
      />
    </div>
  );
}
