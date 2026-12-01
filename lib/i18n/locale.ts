import { defaultLocale, isLocale, type Locale } from "./config";

// Picks the language: the device's saved choice, then the browser's
// preference, then Khmer.
export function resolveLocale({
  cookie,
  acceptLanguage,
}: {
  cookie?: string;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(cookie)) return cookie;

  const preferred = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return {
        language: tag.split("-")[0].toLowerCase(),
        weight: q ? Number(q.trim().slice(2)) : 1,
      };
    })
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => b.weight - a.weight);

  return (
    (preferred.find(({ language }) => isLocale(language))?.language as
      Locale | undefined) ?? defaultLocale
  );
}
