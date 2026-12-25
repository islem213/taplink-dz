import type { DictKey } from "./i18n";

/** Section anchors of the homepage, in navigation order. */
export const HOME_NAV: { href: string; key: DictKey }[] = [
  { href: "#accueil", key: "navHome" },
  { href: "#fonctionnalites", key: "navFeatures" },
  { href: "#comment-ca-marche", key: "navHow" },
  { href: "#tarifs", key: "navPricing" },
  { href: "#faq", key: "navFaq" },
];
