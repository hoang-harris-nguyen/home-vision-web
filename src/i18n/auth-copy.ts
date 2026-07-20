import { enAuthCopy } from "./locales/en/auth";
import { viAuthCopy } from "./locales/vi/auth";
import type { Locale } from "@/lib/i18n";

export type AuthCopy = {
  [Key in keyof typeof viAuthCopy]: Key extends "rateLimited"
    ? (minutes: number) => string
    : string;
};

export function getAuthCopy(locale: Locale): AuthCopy {
  return locale === "en" ? enAuthCopy : viAuthCopy;
}
