import type { ThemeKey } from "./theme";

export type ClientLink = { label: string; url: string };

export type Client = {
  slug: string;
  name: string;
  jobTitle: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  theme: ThemeKey;
  whatsapp: string;
  waMessage: string;
  phone: string;
  linkedin: string;
  facebook: string;
  instagram: string;
  location: string;
  links: ClientLink[];
  /** Hide the public page from search engines when true. */
  noindex: boolean;
  createdAt: string;
  updatedAt: string;
};

export const MAX_CUSTOM_LINKS = 10;
export const MAX_LINK_LABEL = 60;
