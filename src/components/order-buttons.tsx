"use client";

import { deleteOrderAction, setOrderStatusAction } from "@/app/actions";
import { getDict, type Lang } from "@/lib/i18n";
import { CheckIcon, RefreshIcon, TrashIcon } from "./icons";

/** Status toggle and delete button for one saved order (admin only). */
export default function OrderButtons({
  id,
  name,
  status,
  lang = "ar",
}: {
  id: string;
  name: string;
  status: "new" | "done";
  lang?: Lang;
}) {
  const d = getDict(lang);
  const confirmText = d.aoDeleteConfirm.replace("{name}", name);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={setOrderStatusAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value={status === "done" ? "new" : "done"} />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          {status === "done" ? (
            <RefreshIcon className="h-3.5 w-3.5" />
          ) : (
            <CheckIcon className="h-3.5 w-3.5" />
          )}
          {status === "done" ? d.aoMarkNew : d.aoMarkDone}
        </button>
      </form>
      <form
        action={deleteOrderAction}
        onSubmit={(event) => {
          if (!window.confirm(confirmText)) event.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
        >
          <TrashIcon className="h-3.5 w-3.5" />
          {d.aoDelete}
        </button>
      </form>
    </div>
  );
}
