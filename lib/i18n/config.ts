export const locales = ["km", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "km";

export const localeCookie = "locale";

// Each language's name in its own script, the same in every interface.
export const localeNames: Record<Locale, string> = {
  km: "ខ្មែរ",
  en: "English",
};

export function isLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale);
}
