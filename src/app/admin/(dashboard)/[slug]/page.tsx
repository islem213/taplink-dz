import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClientForm from "@/components/client-form";
import DeleteButton from "@/components/delete-button";
import ShareBox from "@/components/share-box";
import StatsCard from "@/components/stats-card";
import { CheckIcon } from "@/components/icons";
import { editTokenFor } from "@/lib/auth";
import { getClient, listClients } from "@/lib/clients";
import { fmt, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    created?: string;
    renamed?: string;
    range?: string;
    order?: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getDict(await getLang());
  return { title: d.aeMetaTitle.replace("{slug}", slug) };
}

export default async function EditClientPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { created, renamed, range, order } = await searchParams;
  const lang = await getLang();
  const d = getDict(lang);
  const client = await getClient(slug);
  if (!client) notFound();

  let takenSlugs: string[] = [];
  try {
    const all = await listClients();
    takenSlugs = all.filter((c) => c.slug !== client.slug).map((c) => c.slug);
  } catch (err) {
    console.error("listClients error:", err);
  }

  return (
    <div className="space-y-6">
      {created === "1" && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckIcon className="h-4 w-4 shrink-0" />
          {order === "1" ? d.aeCreatedFromOrder : d.aeCreated}
        </div>
      )}

      {renamed === "1" && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold leading-6 text-amber-800">
          <CheckIcon className="mt-1 h-4 w-4 shrink-0" />
          <span>{fmt(d.aeRenamed, { slug: client.slug })}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{client.name}</h1>
          <p className="mt-1 text-sm text-slate-500">{d.aeSub}</p>
        </div>
        <DeleteButton slug={client.slug} name={client.name} lang={lang} />
      </div>

      <ShareBox
        slug={client.slug}
        editToken={editTokenFor(client.slug)}
        whatsapp={client.whatsapp}
        lang={lang}
      />

      <StatsCard
        slug={client.slug}
        client={client}
        lang={lang}
        range={range === "30" ? 30 : 7}
      />

      <div className="mx-auto max-w-2xl">
        <ClientForm
          mode="edit"
          initial={client}
          allowSlugChange
          takenSlugs={takenSlugs}
          lang={lang}
          cancelHref="/admin"
          submitLabel={d.save}
        />
      </div>
    </div>
  );
}
