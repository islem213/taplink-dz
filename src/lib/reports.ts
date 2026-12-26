import { fmt, getDict, type Lang } from "./i18n";
import { periodTotals, type Stats } from "./stats";

/** Short WhatsApp report for one page over the last 7 or 30 days. */
export function reportMessage(
  client: { name: string; slug: string },
  stats: Stats,
  days: 7 | 30,
  lang: Lang,
  origin: string,
): string {
  const d = getDict(lang);
  const totals = periodTotals(stats, days);
  const lines = [
    fmt(d.rpMsgHead, { name: client.name, days }),
    fmt(d.rpMsgViews, { n: totals.views }),
    fmt(d.rpMsgClicks, { n: totals.clicks }),
    fmt(d.rpMsgSources, {
      nfc: totals.sources.nfc,
      qr: totals.sources.qr,
      link: totals.sources.link,
    }),
    fmt(d.rpMsgLink, { url: `${origin}/${client.slug}` }),
  ];
  return lines.join("\n");
}
