"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "./i18n";

export const localeStorageKey = "home-vision-locale";
const localeChangeEvent = "home-vision-locale-change";

function isLocale(value: unknown): value is Locale {
  return value === "vi" || value === "en";
}

export function saveLocalePreference(locale: Locale) {
  try {
    localStorage.setItem(localeStorageKey, locale);
  } catch {
    // Storage may be unavailable in privacy-restricted browser contexts.
  }

  window.dispatchEvent(
    new CustomEvent(localeChangeEvent, { detail: { locale } }),
  );
}

export function useLocalePreference(initialLocale: Locale) {
  return useSyncExternalStore(
    (onStoreChange) => {
      function handleStorage(event: StorageEvent) {
        if (event.key === localeStorageKey) {
          onStoreChange();
        }
      }

      window.addEventListener(localeChangeEvent, onStoreChange);
      window.addEventListener("storage", handleStorage);
      return () => {
        window.removeEventListener(localeChangeEvent, onStoreChange);
        window.removeEventListener("storage", handleStorage);
      };
    },
    () => {
      try {
        const savedLocale = localStorage.getItem(localeStorageKey);
        return isLocale(savedLocale) ? savedLocale : initialLocale;
      } catch {
        return initialLocale;
      }
    },
    () => initialLocale,
  );
}
