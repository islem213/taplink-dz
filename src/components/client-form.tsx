"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { saveClientAction } from "@/app/actions";
import { MAX_CUSTOM_LINKS, type Client, type ClientLink } from "@/lib/client-types";
import { IMAGE_ACCEPT, MAX_IMAGE_BYTES, type FormState } from "@/lib/form";
import { getDict, type DictKey, type Lang } from "@/lib/i18n";
import { THEME_KEYS, THEMES, isThemeKey, type ThemeKey } from "@/lib/theme";
import type { Template } from "@/lib/templates";
import { shrinkImage } from "./image-shrink";
import {
  CheckIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  MapPinIcon,
  PhoneIcon,
  PhotoIcon,
  PlusIcon,
  TrashIcon,
  WhatsAppIcon,
} from "./icons";
import {
  btnGhost,
  btnPrimary,
  cardClass,
  hintClass,
  inputClass,
  labelClass,
  textareaClass,
} from "./ui";

type Props = {
  mode: "create" | "edit";
  initial?: Client;
  token?: string;
  /** Admin edit: the short link can be changed. */
  allowSlugChange?: boolean;
  /** Slugs already used by other pages. */
  takenSlugs?: string[];
  lang?: Lang;
  /** Suggested content shown on the create page. */
  templates?: Template[];
  /** Values taken from a saved order request (create from order). */
  prefill?: { name?: string; whatsapp?: string; phone?: string; location?: string };
  /** Order request that created this page, marked as done after save. */
  orderId?: string;
  cancelHref: string;
  submitLabel?: string;
};

const ALLOWED_TYPES = IMAGE_ACCEPT.split(",");
const AVATAR_MAX_SIDE = 800;
const COVER_MAX_SIDE = 1600;
/** Target size after shrinking in the browser (well under the 4 MB limit). */
const SHRINK_TARGET_BYTES = 1.2 * 1024 * 1024;

/** Puts a new file into a file input so the form sends the shrunk image. */
function putFileInInput(input: HTMLInputElement, file: File) {
  try {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
  } catch {
    /* Keep the original file in the input. */
  }
}

const THEME_LABEL_KEYS: Record<ThemeKey, DictKey> = {
  emerald: "themeEmerald",
  blue: "themeBlue",
  rose: "themeRose",
  violet: "themeViolet",
  amber: "themeAmber",
  slate: "themeSlate",
};

export default function ClientForm({
  mode,
  initial,
  token,
  allowSlugChange = false,
  takenSlugs = [],
  lang = "ar",
  templates,
  prefill,
  orderId,
  cancelHref,
  submitLabel,
}: Props) {
  const d = getDict(lang);
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    saveClientAction,
    {},
  );
  const [nameValue, setNameValue] = useState(
    initial?.name ?? prefill?.name ?? "",
  );
  const [slugValue, setSlugValue] = useState(
    mode === "edit" ? (initial?.slug ?? "") : "",
  );
  const [jobValue, setJobValue] = useState(initial?.jobTitle ?? "");
  const [bioValue, setBioValue] = useState(initial?.bio ?? "");
  const [themeValue, setThemeValue] = useState<ThemeKey>(
    isThemeKey(initial?.theme) ? initial.theme : "emerald",
  );
  const [links, setLinks] = useState<ClientLink[]>(
    initial?.links?.map((l) => ({ ...l })) ?? [],
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState("");
  const [coverError, setCoverError] = useState("");
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [removeCover, setRemoveCover] = useState(false);
  const [templateKey, setTemplateKey] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.ok) {
      setPreview(null);
      setCoverPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      if (coverRef.current) coverRef.current.value = "";
    }
  }, [state]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  const currentAvatar = preview ?? (removeAvatar ? null : initial?.avatarUrl || null);
  const currentCover = coverPreview ?? (removeCover ? null : initial?.coverUrl || null);

  async function handlePick(
    event: React.ChangeEvent<HTMLInputElement>,
    maxSide: number,
    setError: (value: string) => void,
    setShown: (value: string | null) => void,
    onPicked: () => void,
  ) {
    const input = event.target;
    const file = input.files?.[0];
    setError("");
    if (!file) {
      setShown(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(d.acImageFormat);
      input.value = "";
      setShown(null);
      return;
    }
    onPicked();
    setShown(URL.createObjectURL(file));
    try {
      const next = await shrinkImage(file, maxSide, SHRINK_TARGET_BYTES);
      if (next !== file) {
        putFileInInput(input, next);
        setShown(URL.createObjectURL(next));
      }
      if (next.size > MAX_IMAGE_BYTES) {
        setError(d.acImageSize);
        setShown(null);
        input.value = "";
      }
    } catch {
      if (file.size > MAX_IMAGE_BYTES) {
        setError(d.acImageSize);
        setShown(null);
        input.value = "";
      }
    }
  }

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    void handlePick(event, AVATAR_MAX_SIDE, setFileError, setPreview, () =>
      setRemoveAvatar(false),
    );
  }

  function handleCover(event: React.ChangeEvent<HTMLInputElement>) {
    void handlePick(event, COVER_MAX_SIDE, setCoverError, setCoverPreview, () =>
      setRemoveCover(false),
    );
  }

  function clearAvatar() {
    setRemoveAvatar(true);
    setPreview(null);
    setFileError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function clearCover() {
    setRemoveCover(true);
    setCoverPreview(null);
    setCoverError("");
    if (coverRef.current) coverRef.current.value = "";
  }

  function applyTemplate(key: string) {
    const template = templates?.find((t) => t.key === key);
    setTemplateKey(key);
    if (!template) return;
    setJobValue(template.jobTitle[lang]);
    setBioValue(template.bio[lang]);
    setThemeValue(template.theme);
    setLinks(
      template.linkLabels[lang].map((label) => ({ label, url: "" })),
    );
  }

  function updateLink(index: number, patch: Partial<ClientLink>) {
    setLinks((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function addLink() {
    setLinks((rows) =>
      rows.length >= MAX_CUSTOM_LINKS ? rows : [...rows, { label: "", url: "" }],
    );
  }

  function removeLink(index: number) {
    setLinks((rows) => rows.filter((_, i) => i !== index));
  }

  function moveLink(index: number, delta: number) {
    setLinks((rows) => {
      const target = index + delta;
      if (target < 0 || target >= rows.length) return rows;
      const next = [...rows];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  const hasAvatar = Boolean(initial?.avatarUrl || preview) && !removeAvatar;
  const hasCover = Boolean(initial?.coverUrl || coverPreview) && !removeCover;
  const showSlugField = mode === "create" || allowSlugChange;
  const nextSlug = slugValue.trim().toLowerCase();
  const slugChanged =
    mode === "edit" &&
    allowSlugChange &&
    Boolean(nextSlug) &&
    nextSlug !== (initial?.slug ?? "");
  const slugTaken =
    showSlugField &&
    Boolean(nextSlug) &&
    nextSlug !== (initial?.slug ?? "") &&
    takenSlugs.includes(nextSlug);

  return (
    <form
      action={formAction}
      className="space-y-5"
      onSubmit={(event) => {
        if (slugTaken) event.preventDefault();
      }}
    >
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="theme" value={themeValue} />
      {mode === "edit" && initial && !allowSlugChange && (
        <input type="hidden" name="slug" value={initial.slug} />
      )}
      {mode === "edit" && initial && allowSlugChange && (
        <input type="hidden" name="originalSlug" value={initial.slug} />
      )}
      {token && <input type="hidden" name="token" value={token} />}
      {orderId && <input type="hidden" name="orderId" value={orderId} />}

      {/* Templates (create only) */}
      {mode === "create" && templates && templates.length > 0 && (
        <section className={`${cardClass} p-5 sm:p-6`}>
          <h2 className="text-base font-extrabold text-slate-900">
            {d.cfTemplateTitle}
          </h2>
          <p className={hintClass}>{d.cfTemplateHint}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {templates.map((template) => {
              const active = templateKey === template.key;
              return (
                <button
                  key={template.key}
                  type="button"
                  onClick={() => applyTemplate(template.key)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3.5 py-2 text-sm font-bold transition ${
                    active
                      ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60"
                  }`}
                >
                  {template.label[lang] || d.cfTemplateGeneral}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Image / logo */}
      <section className={`${cardClass} p-5 sm:p-6`}>
        <h2 className="text-base font-extrabold text-slate-900">{d.cfAvatarTitle}</h2>
        <p className={hintClass}>{d.cfAvatarHint}</p>
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
          {currentAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentAvatar}
              alt={d.cfAvatarTitle}
              className="h-24 w-24 rounded-full border border-slate-200 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-3xl font-extrabold text-slate-400">
              {nameValue.trim().charAt(0) || <PhotoIcon className="h-8 w-8" />}
            </div>
          )}
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <label className={`${btnGhost} cursor-pointer`}>
                <PhotoIcon className="h-4 w-4" />
                {currentAvatar ? d.cfChangeImage : d.cfPickImage}
                <input
                  ref={fileRef}
                  name="avatar"
                  type="file"
                  accept={IMAGE_ACCEPT}
                  onChange={handleFile}
                  className="sr-only"
                />
              </label>
              {hasAvatar && (
                <button
                  type="button"
                  onClick={clearAvatar}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  <TrashIcon className="h-4 w-4" />
                  {d.cfRemoveImage}
                </button>
              )}
            </div>
            {removeAvatar && (
              <p className="text-xs font-semibold text-amber-700">
                {d.cfImageRemovedNote}
              </p>
            )}
            {fileError && (
              <p className="text-sm font-semibold text-red-600">{fileError}</p>
            )}
          </div>
        </div>
        <input type="hidden" name="removeAvatar" value={removeAvatar ? "1" : "0"} />

        {/* Cover image */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-sm font-extrabold text-slate-800">{d.cfCoverTitle}</h3>
          <p className={hintClass}>{d.cfCoverHint}</p>
          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
            {currentCover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentCover}
                alt={d.cfCoverTitle}
                className="h-20 w-32 rounded-xl border border-slate-200 object-cover shadow-sm"
              />
            ) : (
              <div
                className="flex h-20 w-32 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm"
                style={{
                  background: `linear-gradient(135deg, ${THEMES[themeValue].from}, ${THEMES[themeValue].to})`,
                }}
              >
                {d.cfCoverTitle.replace(" (اختياري)", "").replace(" (optionnel)", "")}
              </div>
            )}
            <div className="flex flex-col items-center gap-2 sm:items-start">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <label className={`${btnGhost} cursor-pointer`}>
                  <PhotoIcon className="h-4 w-4" />
                  {currentCover ? d.cfCoverChange : d.cfCoverPick}
                  <input
                    ref={coverRef}
                    name="cover"
                    type="file"
                    accept={IMAGE_ACCEPT}
                    onChange={handleCover}
                    className="sr-only"
                  />
                </label>
                {hasCover && (
                  <button
                    type="button"
                    onClick={clearCover}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50"
                  >
                    <TrashIcon className="h-4 w-4" />
                    {d.cfCoverRemove}
                  </button>
                )}
              </div>
              {removeCover && (
                <p className="text-xs font-semibold text-amber-700">
                  {d.cfCoverRemovedNote}
                </p>
              )}
              {coverError && (
                <p className="text-sm font-semibold text-red-600">{coverError}</p>
              )}
            </div>
          </div>
          <input type="hidden" name="removeCover" value={removeCover ? "1" : "0"} />
        </div>
      </section>

      {/* Basic info */}
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <h2 className="text-base font-extrabold text-slate-900">{d.cfBasicTitle}</h2>
        <div>
          <label htmlFor="name" className={labelClass}>
            {d.cfName} <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            name="name"
            required
            maxLength={120}
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            placeholder={d.cfNamePh}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="jobTitle" className={labelClass}>
            {d.cfJob} <span className="text-red-500">*</span>
          </label>
          <input
            id="jobTitle"
            name="jobTitle"
            required
            maxLength={120}
            value={jobValue}
            onChange={(e) => setJobValue(e.target.value)}
            placeholder={d.cfJobPh}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="bio" className={labelClass}>
            {d.cfBio}
          </label>
          <textarea
            id="bio"
            name="bio"
            maxLength={800}
            value={bioValue}
            onChange={(e) => setBioValue(e.target.value)}
            placeholder={d.cfBioPh}
            className={textareaClass}
          />
          <p className={hintClass}>{d.cfBioHint}</p>
        </div>

        {/* Theme color */}
        <div>
          <span className={labelClass}>{d.cfThemeTitle}</span>
          <p className={hintClass}>{d.cfThemeHint}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {THEME_KEYS.map((key) => {
              const active = key === themeValue;
              const palette = THEMES[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setThemeValue(key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-[13px] font-bold transition ${
                    active
                      ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${palette.from}, ${palette.to})`,
                    }}
                  />
                  {d[THEME_LABEL_KEYS[key]]}
                </button>
              );
            })}
          </div>
        </div>

        {showSlugField && (
          <div>
            <label htmlFor="slug" className={labelClass}>
              {d.cfSlug}
            </label>
            <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10">
              <span
                dir="ltr"
                className="border-l border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-500"
              >
                /
              </span>
              <input
                id="slug"
                name="slug"
                required={mode === "edit"}
                maxLength={40}
                dir="ltr"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={slugValue}
                onChange={(e) => setSlugValue(e.target.value)}
                placeholder="amine-benali"
                aria-invalid={slugTaken}
                className="w-full bg-transparent px-3 py-3 text-left text-[15px] outline-none placeholder:text-slate-300"
              />
            </div>
            {slugTaken && (
              <p role="alert" className="mt-2 text-[13px] font-semibold text-red-600">
                {d.cfSlugTaken}
              </p>
            )}
            {mode === "create" ? (
              <p className={hintClass}>{d.cfSlugHintCreate}</p>
            ) : (
              <>
                <p className={hintClass}>{d.cfSlugHintEdit}</p>
                <div
                  role="note"
                  className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] font-semibold leading-6 text-amber-800"
                >
                  <span aria-hidden className="mt-0.5 text-base leading-none">
                    ⚠
                  </span>
                  <span>
                    {slugChanged ? (
                      <>
                        {d.cfSlugWarnChanged
                          .replace("{old}", initial?.slug ?? "")
                          .replace("{next}", nextSlug)}
                      </>
                    ) : (
                      d.cfSlugWarn
                    )}
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
          <label className="flex items-start gap-2.5 text-sm font-bold text-slate-700">
            <input
              type="checkbox"
              name="noindex"
              value="1"
              defaultChecked={initial?.noindex ?? false}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-600"
            />
            <span>
              {d.cfNoindex}
              <span className="mt-1 block text-xs font-medium leading-5 text-slate-500">
                {d.cfNoindexHint}
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* Contact */}
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <h2 className="text-base font-extrabold text-slate-900">{d.cfContactTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="whatsapp" className={labelClass}>
              <WhatsAppIcon className="ml-1 inline h-4 w-4 text-[#25D366]" />
              {d.cfWhatsapp}
            </label>
            <input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              dir="ltr"
              inputMode="tel"
              maxLength={40}
              defaultValue={initial?.whatsapp ?? prefill?.whatsapp}
              placeholder="213550123456"
              className={`${inputClass} text-left`}
            />
            <p className={hintClass}>{d.cfWhatsappHint}</p>
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>
              <PhoneIcon className="ml-1 inline h-4 w-4 text-slate-500" />
              {d.cfPhone}
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              dir="ltr"
              inputMode="tel"
              maxLength={40}
              defaultValue={initial?.phone ?? prefill?.phone}
              placeholder="+213550123456"
              className={`${inputClass} text-left`}
            />
            <p className={hintClass}>{d.cfPhoneHint}</p>
          </div>
        </div>
        <div>
          <label htmlFor="waMessage" className={labelClass}>
            {d.cfWaMsg}
          </label>
          <input
            id="waMessage"
            name="waMessage"
            maxLength={200}
            defaultValue={initial?.waMessage}
            placeholder={d.cfWaMsgPh}
            className={inputClass}
          />
          <p className={hintClass}>{d.cfWaMsgHint}</p>
        </div>
        <div>
          <label htmlFor="linkedin" className={labelClass}>
            <LinkedInIcon className="ml-1 inline h-4 w-4 text-[#0A66C2]" />
            LinkedIn
          </label>
          <input
            id="linkedin"
            name="linkedin"
            dir="ltr"
            maxLength={300}
            defaultValue={initial?.linkedin}
            placeholder="linkedin.com/in/username"
            className={`${inputClass} text-left`}
          />
        </div>
        <div>
          <label htmlFor="facebook" className={labelClass}>
            <FacebookIcon className="ml-1 inline h-4 w-4 text-[#1877F2]" />
            Facebook
          </label>
          <input
            id="facebook"
            name="facebook"
            dir="ltr"
            maxLength={300}
            defaultValue={initial?.facebook}
            placeholder="facebook.com/username"
            className={`${inputClass} text-left`}
          />
        </div>
        <div>
          <label htmlFor="instagram" className={labelClass}>
            <InstagramIcon className="ml-1 inline h-4 w-4 text-[#E1306C]" />
            Instagram
          </label>
          <input
            id="instagram"
            name="instagram"
            dir="ltr"
            maxLength={300}
            defaultValue={initial?.instagram}
            placeholder="instagram.com/username"
            className={`${inputClass} text-left`}
          />
        </div>
        <p className={hintClass}>{d.cfSocialHint}</p>
      </section>

      {/* Custom links */}
      <section className={`${cardClass} space-y-3 p-5 sm:p-6`}>
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{d.cfLinksTitle}</h2>
          <p className={hintClass}>{d.cfLinksHint}</p>
        </div>
        {links.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-500">
            {d.cfAddLink}
          </p>
        )}
        {links.map((link, index) => (
          <div
            key={index}
            className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-[1fr_1.3fr_auto] sm:items-end"
          >
            <div>
              <label
                htmlFor={`linkLabel-${index}`}
                className="mb-1 block text-xs font-bold text-slate-600"
              >
                {d.cfLinkLabel}
              </label>
              <input
                id={`linkLabel-${index}`}
                name="linkLabel"
                maxLength={60}
                value={link.label}
                onChange={(e) => updateLink(index, { label: e.target.value })}
                placeholder={d.cfLinkLabel}
                className={`${inputClass} px-3 py-2.5 text-sm`}
              />
            </div>
            <div>
              <label
                htmlFor={`linkUrl-${index}`}
                className="mb-1 block text-xs font-bold text-slate-600"
              >
                {d.cfLinkUrl}
              </label>
              <input
                id={`linkUrl-${index}`}
                name="linkUrl"
                dir="ltr"
                maxLength={400}
                value={link.url}
                onChange={(e) => updateLink(index, { url: e.target.value })}
                placeholder="https://"
                className={`${inputClass} px-3 py-2.5 text-left text-sm`}
              />
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveLink(index, -1)}
                disabled={index === 0}
                title={d.cfMoveUp}
                aria-label={d.cfMoveUp}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveLink(index, 1)}
                disabled={index === links.length - 1}
                title={d.cfMoveDown}
                aria-label={d.cfMoveDown}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeLink(index)}
                title={d.cfRemoveLink}
                aria-label={d.cfRemoveLink}
                className="rounded-lg border border-red-200 bg-white px-2.5 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {links.length < MAX_CUSTOM_LINKS && (
          <button type="button" onClick={addLink} className={btnGhost}>
            <PlusIcon className="h-4 w-4" />
            {d.cfAddLink}
          </button>
        )}
      </section>

      {/* Location */}
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <h2 className="text-base font-extrabold text-slate-900">
          {d.cfLocationTitle}{" "}
          <span className="text-xs font-semibold text-slate-400">{d.cfOptional}</span>
        </h2>
        <div>
          <label htmlFor="location" className={labelClass}>
            <MapPinIcon className="ml-1 inline h-4 w-4 text-emerald-600" />
            {d.cfLocation}
          </label>
          <input
            id="location"
            name="location"
            maxLength={300}
            defaultValue={initial?.location ?? prefill?.location}
            placeholder={d.cfLocationPh}
            className={inputClass}
          />
          <p className={hintClass}>{d.cfLocationHint}</p>
        </div>
      </section>

      {/* Status + actions */}
      <div className="space-y-4">
        {state.error && (
          <p
            aria-live="polite"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          >
            {state.error}
          </p>
        )}
        {state.ok && !state.error && (
          <p
            aria-live="polite"
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
          >
            <CheckIcon className="h-4 w-4 shrink-0" />
            {state.message ?? d.saved}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending || slugTaken}
            className={btnPrimary}
          >
            {pending ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <CheckIcon className="h-4 w-4" />
            )}
            {pending ? d.saving : (submitLabel ?? d.save)}
          </button>
          <Link href={cancelHref} className={btnGhost}>
            {cancelHref.startsWith("/admin") ? d.cfCancelAdmin : d.cfCancelClient}
          </Link>
        </div>
      </div>
    </form>
  );
}
