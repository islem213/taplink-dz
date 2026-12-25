"use client";

import { deleteClientAction } from "@/app/actions";
import { getDict, type Lang } from "@/lib/i18n";
import { TrashIcon } from "./icons";

export default function DeleteButton({
  slug,
  name,
  lang = "ar",
}: {
  slug: string;
  name: string;
  lang?: Lang;
}) {
  const d = getDict(lang);
  const confirmText = d.deleteConfirm.replace("{name}", name);
  return (
    <form
      action={deleteClientAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
      >
        <TrashIcon className="h-4 w-4" />
        {d.deletePage}
      </button>
    </form>
  );
}
