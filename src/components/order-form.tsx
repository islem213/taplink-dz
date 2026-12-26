"use client";

import { useState } from "react";
import { telLink, waLink } from "@/lib/format";
import { getDict, type Lang } from "@/lib/i18n";
import { CheckIcon, PhoneIcon, WhatsAppIcon } from "./icons";
import { inputClass, labelClass } from "./ui";

/**
 * Order request form on the home page.
 * Saves the request for the admin inbox, then opens WhatsApp.
 * A call button is always shown as a fallback.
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
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [waHref, setWaHref] = useState("");

  function buildMessage(cleanName: string, cleanPhone: string, cleanCity: string) {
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
    return lines.filter(Boolean).join("\n");
  }

  function openLink(href: string) {
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function saveRequest(payload: string) {
    try {
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon("/api/orders", blob)) return Promise.resolve(true);
      }
    } catch {
      /* fall back to fetch below */
    }
    return fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    })
      .then((res) => res.ok)
      .catch(() => false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    const text = buildMessage(cleanName, cleanPhone, cleanCity);
    const href = whatsapp ? waLink(whatsapp, text) : "";
    const payload = JSON.stringify({
      name: cleanName,
      phone: cleanPhone,
      city: cleanCity,
      lang,
    });

    if (whatsapp) {
      // Open WhatsApp at once, and save the request in the background.
      void saveRequest(payload);
      setWaHref(href);
      setSaved(true);
      openLink(href);
      return;
    }

    // No WhatsApp number: wait for the save, then show the call fallback.
    setPending(true);
    const ok = await saveRequest(payload);
    setPending(false);
    setSaved(true);
    if (!ok) setError(d.ofSaveFail);
  }

  if (saved) {
    return (
      <div className="rounded-3xl bg-white p-5 text-start text-slate-900 shadow-2xl shadow-emerald-900/20 sm:p-6">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <CheckIcon className="h-5 w-5" />
        </span>
        <h3 className="mt-3 text-base font-black text-slate-900">
          {error ? d.ofSaveFail : d.ofSaved}
        </h3>
        <p className="mt-1.5 text-[13px] leading-6 text-slate-600">
          {d.ofSavedNote}
        </p>
        <div className="mt-4 space-y-2.5">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-extrabold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-[#1fb958]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {d.ofOpenWa}
            </a>
          )}
          {whatsapp && (
            <a
              href={telLink("+" + whatsapp)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 transition hover:bg-slate-50"
            >
              <PhoneIcon className="h-4 w-4" />
              {d.ofCall}
            </a>
          )}
        </div>
      </div>
    );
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
        disabled={pending}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm shadow-emerald-900/20 transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 disabled:opacity-60"
      >
        <WhatsAppIcon className="h-5 w-5" />
        {pending ? d.ofSending : d.ofSubmit}
      </button>
      <p className="mt-2.5 text-center text-[11px] leading-5 text-slate-500">
        {d.ofNote}
      </p>
    </form>
  );
}
