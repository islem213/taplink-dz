"use client";

import { useEffect, useState } from "react";
import { getDict, type Lang } from "@/lib/i18n";
import { NfcIcon } from "./icons";

type NdefWriter = {
  write: (message: {
    records: { recordType: string; data: string }[];
  }) => Promise<void>;
};

type WriteState = "idle" | "writing" | "ok" | "fail" | "unsupported";

/**
 * Writes the NFC link to a card with Web NFC (Android Chrome, HTTPS only).
 * Falls back to instructions when the browser has no Web NFC.
 */
export default function NfcWriter({
  url,
  lang = "ar",
}: {
  url: string;
  lang?: Lang;
}) {
  const d = getDict(lang);
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<WriteState>("idle");

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" && "NDEFReader" in (window as object),
    );
  }, []);

  async function handleWrite() {
    const Ctor = (
      window as unknown as { NDEFReader?: new () => NdefWriter }
    ).NDEFReader;
    if (!Ctor) {
      setState("unsupported");
      return;
    }
    setState("writing");
    try {
      const writer = new Ctor();
      await writer.write({ records: [{ recordType: "url", data: url }] });
      setState("ok");
    } catch (err) {
      console.error("NFC write error:", err);
      setState("fail");
    }
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
          <NfcIcon className="h-5 w-5" />
          {d.pkNfcUrl}
        </p>
        {supported ? (
          <button
            type="button"
            onClick={handleWrite}
            disabled={state === "writing"}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
          >
            <NfcIcon className="h-4 w-4" />
            {state === "writing" ? d.pkWriting : d.pkWriteBtn}
          </button>
        ) : (
          <span className="text-xs font-semibold leading-5 text-emerald-900/80">
            {d.pkNoNfc}
          </span>
        )}
      </div>
      {state === "ok" && (
        <p className="mt-2 text-sm font-bold text-emerald-800">{d.pkWrote}</p>
      )}
      {(state === "fail" || state === "unsupported") && (
        <p className="mt-2 text-sm font-bold text-red-700">
          {state === "fail" ? d.pkWriteFail : d.pkNoNfc}
        </p>
      )}
    </div>
  );
}
