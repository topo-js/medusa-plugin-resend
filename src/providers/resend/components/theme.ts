import type { ResendTheme } from "../types";

export type ResolvedTheme = {
  storeName: string;
  logoUrl?: string;
  logoWidth: number;
  fontFamily: string;
  footer?: string;
  supportEmail?: string;
  timeZone: string;
  square: boolean;
  colors: Required<NonNullable<ResendTheme["colors"]>>;
};

// Neutral defaults (Medusa's own zinc palette), so the emails look right before any branding.
export const DEFAULT_THEME: ResolvedTheme = {
  storeName: "Store",
  logoWidth: 120,
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  timeZone: "UTC",
  square: false,
  colors: {
    primary: "#18181b",
    primaryText: "#ffffff",
    heading: "#18181b",
    text: "#3f3f46",
    muted: "#71717a",
    background: "#f4f4f5",
    card: "#ffffff",
    highlight: "#fafafa",
    border: "#e4e4e7",
    accent: "#16a34a",
    danger: "#b91c1c",
  },
};

/** The theme a template renders with: the provider's `theme` option over the defaults. */
export const resolveTheme = (theme?: ResendTheme): ResolvedTheme => ({
  ...DEFAULT_THEME,
  ...stripUndefined(theme ?? {}),
  colors: { ...DEFAULT_THEME.colors, ...stripUndefined(theme?.colors ?? {}) },
});

const stripUndefined = <T extends object>(value: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined),
  ) as Partial<T>;

/** A corner radius, 0 when the theme is `square`. */
export const radius = (theme: ResolvedTheme, px: number | string) =>
  theme.square ? 0 : px;

/** "Shop <orders@shop.example>" -> "Shop". */
export const senderName = (from?: string) =>
  from?.match(/^\s*"?([^"<]+?)"?\s*</)?.[1]?.trim() || undefined;
