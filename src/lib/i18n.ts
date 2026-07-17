export const locales = ["vi", "en"] as const;

export type Locale = (typeof locales)[number];

export function localizedPath(locale: Locale, path = "") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (locale === "en") {
    return normalizedPath === "/" ? "/en" : `/en${normalizedPath}`;
  }

  return normalizedPath;
}

export function readinessPath(locale: Locale) {
  return locale === "en" ? "/en/get-started" : "/get-started";
}
