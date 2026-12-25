import type { Metadata } from "next";
import ClientForm from "@/components/client-form";
import { listClients } from "@/lib/clients";
import { getDict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { TEMPLATES } from "@/lib/templates";

export async function generateMetadata(): Promise<Metadata> {
  const d = getDict(await getLang());
  return { title: d.npMetaTitle };
}

export default async function NewClientPage() {
  const lang = await getLang();
  const d = getDict(lang);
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
      <ClientForm
        mode="create"
        takenSlugs={takenSlugs}
        lang={lang}
        templates={TEMPLATES}
        cancelHref="/admin"
        submitLabel={d.npSubmit}
      />
    </div>
  );
}
