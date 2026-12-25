import type { DictKey } from "./i18n";

export type PlanId = "basic" | "pro" | "business";

export type PricingPlan = {
  id: PlanId;
  /** Package name shown to visitors. */
  name: string;
  /** Price in Algerian dinars (DA). Edit these placeholders as needed. */
  price: number;
  /** Number of NFC cards included. */
  cards: number;
  featured?: boolean;
  desc: DictKey;
  features: DictKey[];
};

/** Homepage pricing packages. Change names, prices or card counts here. */
export const PRICING: PricingPlan[] = [
  {
    id: "basic",
    name: "Basic",
    price: 1500,
    cards: 1,
    desc: "planBasicDesc",
    features: ["planBasicF1", "planBasicF2", "planBasicF3"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 2000,
    cards: 1,
    featured: true,
    desc: "planProDesc",
    features: ["planProF1", "planProF2", "planProF3", "planProF4", "planProF5"],
  },
  {
    id: "business",
    name: "Business",
    price: 8000,
    cards: 5,
    desc: "planBizDesc",
    features: ["planBizF1", "planBizF2", "planBizF3"],
  },
];

/** 1500 -> "1 500" (Latin digits with a thin space). */
export function formatAmount(price: number): string {
  return String(price).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** 1500 -> "1 500 DA". */
export function formatPrice(price: number): string {
  return `${formatAmount(price)} DA`;
}
