const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60";

export const btnPrimary = `${btnBase} bg-emerald-600 px-4 py-2.5 text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700`;

export const btnPrimarySm = `${btnBase} bg-emerald-600 px-3.5 py-2 text-[13px] text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700`;

export const btnDark = `${btnBase} bg-slate-900 px-4 py-2.5 text-white shadow-sm shadow-slate-900/15 hover:bg-slate-700`;

export const btnGhost = `${btnBase} border border-slate-200 bg-white px-4 py-2.5 text-slate-700 hover:border-slate-300 hover:bg-slate-50`;

export const btnGhostSm = `${btnBase} border border-slate-200 bg-white px-3.5 py-2 text-[13px] text-slate-700 hover:border-slate-300 hover:bg-slate-50`;

export const cardClass =
  "rounded-3xl border border-slate-200/80 bg-white shadow-sm";

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

export const textareaClass = `${inputClass} min-h-28 resize-y leading-7`;

export const labelClass = "mb-1.5 block text-sm font-bold text-slate-700";

export const hintClass = "mt-1.5 text-xs leading-5 text-slate-500";
