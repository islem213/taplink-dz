import { ContactIcon, PhoneIcon, WhatsAppIcon } from "./icons";
import { getDict, type Lang } from "@/lib/i18n";

/**
 * Decorative phone mockup that mirrors the real public profile layout
 * (same emerald palette and action buttons). All text is generic on purpose.
 */
export default function ProfilePhone({ lang }: { lang: Lang }) {
  const d = getDict(lang);
  return (
    <div
      aria-hidden="true"
      className="relative z-20 w-[190px] rounded-[2.4rem] border-[6px] border-slate-900 bg-slate-900 shadow-[0_32px_70px_-25px_rgba(6,78,59,0.55)] sm:w-[250px] sm:rounded-[2.8rem] sm:border-[7px]"
    >
      <div className="overflow-hidden rounded-[1.95rem] bg-[#f6f5f0] sm:rounded-[2.3rem]">
        <div className="flex justify-center pt-2">
          <span className="h-1.5 w-12 rounded-full bg-slate-900/80 sm:w-16" />
        </div>
        <div className="relative mt-2 h-16 overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 sm:h-20">
          <div className="absolute -start-6 -top-8 h-20 w-20 rounded-full bg-white/15 blur-lg" />
          <div className="absolute -bottom-8 end-6 h-16 w-16 rounded-full bg-white/10 blur-md" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.25)_1px,transparent_0)] [background-size:12px_12px]" />
        </div>
        <div className="px-3 pb-4 sm:px-4 sm:pb-5">
          <div className="relative -mt-8 flex justify-center sm:-mt-9">
            <div className="rounded-full bg-gradient-to-br from-emerald-300 to-teal-600 p-[2.5px] shadow-lg shadow-slate-900/10">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-emerald-50 text-emerald-700 sm:h-20 sm:w-20">
                <ContactIcon className="h-7 w-7 sm:h-8 sm:w-8" />
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-[13px] font-black leading-tight text-slate-900 sm:text-[17px]">
            {d.mockName}
          </p>
          <p className="mt-1 text-center text-[10px] font-extrabold text-emerald-700 sm:text-xs">
            {d.mockJob}
          </p>
          <p className="mx-auto mt-2 text-center text-[9px] leading-4 text-slate-500 sm:text-[11px] sm:leading-5">
            {d.mockBio}
          </p>
          <div className="mt-4 space-y-2">
            <div className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-2 py-2 text-[10px] font-extrabold text-white shadow-sm shadow-emerald-500/25 sm:gap-2 sm:rounded-2xl sm:px-3 sm:py-3 sm:text-xs">
              <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {d.waContact}
            </div>
            <div className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#065f46] px-2 py-2 text-[10px] font-extrabold text-white shadow-sm shadow-slate-900/15 sm:gap-2 sm:rounded-2xl sm:px-3 sm:py-3 sm:text-xs">
              <PhoneIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {d.callPhone}
            </div>
            <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-2 py-2 text-[10px] font-extrabold text-slate-800 shadow-sm sm:gap-2 sm:rounded-2xl sm:px-3 sm:py-3 sm:text-xs">
              <ContactIcon className="h-3.5 w-3.5 text-emerald-700 sm:h-4 sm:w-4" />
              {d.saveContact}
              <span className="rounded bg-slate-100 px-1 py-0.5 text-[8px] font-bold text-slate-500">
                vCard
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
