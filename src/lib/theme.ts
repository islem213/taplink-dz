export const THEME_KEYS = [
  "emerald",
  "blue",
  "rose",
  "violet",
  "amber",
  "slate",
] as const;

export type ThemeKey = (typeof THEME_KEYS)[number];

export type ThemePalette = {
  /** Strong color for gradients and icons. */
  from: string;
  /** Second gradient color. */
  to: string;
  /** Readable text color (job title, links). */
  text: string;
  /** Avatar ring start color. */
  ring: string;
  /** Very light tint for backgrounds. */
  soft: string;
  /** Border tint. */
  border: string;
  /** Dark button background. */
  dark: string;
};

export const THEMES: Record<ThemeKey, ThemePalette> = {
  emerald: {
    from: "#10b981",
    to: "#0d9488",
    text: "#047857",
    ring: "#34d399",
    soft: "#ecfdf5",
    border: "#a7f3d0",
    dark: "#065f46",
  },
  blue: {
    from: "#3b82f6",
    to: "#2563eb",
    text: "#1d4ed8",
    ring: "#60a5fa",
    soft: "#eff6ff",
    border: "#bfdbfe",
    dark: "#1e3a8a",
  },
  rose: {
    from: "#f43f5e",
    to: "#e11d48",
    text: "#be123c",
    ring: "#fb7185",
    soft: "#fff1f2",
    border: "#fecdd3",
    dark: "#881337",
  },
  violet: {
    from: "#8b5cf6",
    to: "#7c3aed",
    text: "#6d28d9",
    ring: "#a78bfa",
    soft: "#f5f3ff",
    border: "#ddd6fe",
    dark: "#4c1d95",
  },
  amber: {
    from: "#f59e0b",
    to: "#d97706",
    text: "#b45309",
    ring: "#fbbf24",
    soft: "#fffbeb",
    border: "#fde68a",
    dark: "#78350f",
  },
  slate: {
    from: "#475569",
    to: "#334155",
    text: "#334155",
    ring: "#64748b",
    soft: "#f8fafc",
    border: "#cbd5e1",
    dark: "#0f172a",
  },
};

export function isThemeKey(value: unknown): value is ThemeKey {
  return typeof value === "string" && (THEME_KEYS as readonly string[]).includes(value);
}

export function themeOf(value: unknown): ThemeKey {
  return isThemeKey(value) ? value : "emerald";
}

export function paletteOf(value: unknown): ThemePalette {
  return THEMES[themeOf(value)];
}
