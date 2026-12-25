"use client";

import Link from "next/link";
import { useRef } from "react";
import { SearchIcon } from "./icons";
import { btnGhostSm, inputClass } from "./ui";
import { getDict, type Lang } from "@/lib/i18n";

export default function AdminListControls({
  q,
  sort,
  lang = "ar",
}: {
  q: string;
  sort: string;
  lang?: Lang;
}) {
  const d = getDict(lang);
  const formRef = useRef<HTMLFormElement>(null);
  const sortOptions = [
    { value: "updated", label: d.sortUpdated },
    { value: "created", label: d.sortCreated },
    { value: "name", label: d.sortName },
    { value: "views", label: d.sortViews },
  ];

  return (
    <form
      ref={formRef}
      method="get"
      action="/admin"
      className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
    >
      <div className="relative min-w-0 flex-1">
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 rtl:right-3.5 ltr:left-3.5">
          <SearchIcon className="h-4 w-4" />
        </span>
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={80}
          placeholder={d.searchPlaceholder}
          aria-label={d.searchAria}
          className={`${inputClass} pr-10 rtl:pr-10 ltr:pl-10 ltr:pr-4`}
        />
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="sort" className="shrink-0 text-sm font-bold text-slate-600">
          {d.sortLabel}
        </label>
        <select
          id="sort"
          name="sort"
          defaultValue={sort}
          onChange={() => formRef.current?.requestSubmit()}
          className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="submit" className={btnGhostSm}>
          {d.search}
        </button>
        {q && (
          <Link href={`/admin?sort=${sort}`} className={btnGhostSm}>
            {d.clear}
          </Link>
        )}
      </div>
    </form>
  );
}
