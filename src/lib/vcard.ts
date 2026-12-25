import type { Client } from "./clients";
import { waDigits } from "./format";

function esc(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function buildVCard(c: Client, origin: string): string {
  const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0", `N:${esc(c.name)};;;;`, `FN:${esc(c.name)}`];

  if (c.jobTitle) lines.push(`TITLE:${esc(c.jobTitle)}`);

  const phoneDigits = c.phone.replace(/\D/g, "");
  if (c.phone) lines.push(`TEL;TYPE=CELL,VOICE:${c.phone}`);
  if (c.whatsapp) {
    const wa = waDigits(c.whatsapp);
    if (wa && (!phoneDigits || (!phoneDigits.endsWith(wa) && !wa.endsWith(phoneDigits)))) {
      lines.push(`TEL;TYPE=CELL:${wa.length >= 10 ? "+" + wa : wa}`);
    }
  }

  lines.push(`URL:${origin}/${c.slug}`);
  if (c.linkedin) lines.push(`URL;TYPE=LinkedIn:${c.linkedin}`);
  if (c.facebook) lines.push(`URL;TYPE=Facebook:${c.facebook}`);
  if (c.instagram) lines.push(`URL;TYPE=Instagram:${c.instagram}`);
  if (c.location) lines.push(`ADR;TYPE=WORK:;;${esc(c.location)};;;;`);
  if (c.bio) lines.push(`NOTE:${esc(c.bio)}`);

  const photo = c.avatarUrl
    ? c.avatarUrl.startsWith("http")
      ? c.avatarUrl
      : origin + c.avatarUrl
    : "";
  if (photo) lines.push(`PHOTO;VALUE=URI:${photo}`);

  lines.push("END:VCARD");
  return lines.join("\r\n") + "\r\n";
}
