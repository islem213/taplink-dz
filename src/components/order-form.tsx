"use client";

import { useState } from "react";
import { waLink } from "@/lib/format";
import { getDict, type Lang } from "@/lib/i18n";
import { WhatsAppIcon } from "./icons";
import { inputClass, labelClass } from "./ui";

/**
 * Order request form on the home page.
 * Builds a ready WhatsApp message with name, phone and city.
 */
export default function OrderForm({
  lang = "ar",
  whatsapp,
}: {
  lang?: Lang;
  whatsapp: string;
}) {
  const d = getDict(lang);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!whatsapp) {
      setError(d.ofUnavailable);
      return;
    }
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanCity = city.trim();
    if (!cleanName) {
      setError(d.ofNameBad);
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 9) {
      setError(d.ofPhoneBad);
      return;
    }
    setError("");
    const lines =
      lang === "fr"
        ? [
            "Bonjour TapLink DZ, je souhaite commander une carte NFC.",
            `Nom : ${cleanName}`,
            `Téléphone : ${cleanPhone}`,
            cleanCity ? `Ville : ${cleanCity}` : "",
          ]
        : [
            "مرحباً TapLink DZ، أريد طلب بطاقة NFC.",
            `الاسم: ${cleanName}`,
            `الهاتف: ${cleanPhone}`,
            cleanCity ? `المدينة: ${cleanCity}` : "",
          ];
    const text = lines.filter(Boolean).join("\n");
    const link = document.createElement("a");
    link.href = waLink(whatsapp, text);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl bg-white p-5 text-start text-slate-900 shadow-2xl shadow-emerald-900/20 sm:p-6"
    >
      <h3 className="text-base font-black text-slate-900">{d.homeOrderFormTitle}</h3>
      <div className="mt-4 space-y-3">
        <div>
          <label htmlFor="order-name" className={labelClass}>
            {d.ofName} <span className="text-red-500">*</span>
          </label>
          <input
            id="order-name"
            name="order-name"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={d.ofNamePh}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="order-phone" className={labelClass}>
            {d.ofPhone} <span className="text-red-500">*</span>
          </label>
          <input
            id="order-phone"
            name="order-phone"
            type="tel"
            dir="ltr"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={d.ofPhonePh}
            className={`${inputClass} text-left`}
          />
        </div>
        <div>
          <label htmlFor="order-city" className={labelClass}>
            {d.ofCity}
          </label>
          <input
            id="order-city"
            name="order-city"
            autoComplete="address-level2"
            maxLength={80}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={d.ofCityPh}
            className={inputClass}
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[13px] font-semibold text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm shadow-emerald-900/20 transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
      >
        <WhatsAppIcon className="h-5 w-5" />
        {d.ofSubmit}
      </button>
      <p className="mt-2.5 text-center text-[11px] leading-5 text-slate-500">
        {d.ofNote}
      </p>
    </form>
  );
}
