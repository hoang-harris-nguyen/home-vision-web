"use client";

import { useEffect, useState } from "react";
import { getMarketingCopy } from "@/i18n/marketing-copy";
import type { Locale } from "@/lib/i18n";
import {
  saveLocalePreference,
  useLocalePreference,
} from "@/lib/locale-preference";
import styles from "./appearance-controls.module.css";

type Theme = "light" | "dark";

const themeStorageKey = "home-vision-theme";

type AppearanceControlsProps = {
  locale: Locale;
};

export function AppearanceControls({ locale }: AppearanceControlsProps) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const selectedLocale = useLocalePreference(locale);
  const copy = getMarketingCopy(selectedLocale).controls;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const activeTheme = document.documentElement.dataset.theme;
      setTheme(activeTheme === "dark" ? "dark" : "light");
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  function toggleTheme() {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.style.colorScheme = nextTheme;
    try {
      localStorage.setItem(themeStorageKey, nextTheme);
    } catch {
      // Keep the control usable when storage is unavailable.
    }
    setTheme(nextTheme);
  }

  function toggleLocale() {
    const nextLocale: Locale = selectedLocale === "vi" ? "en" : "vi";
    saveLocalePreference(nextLocale);
  }

  const isDark = theme === "dark";
  const themeLabel = isDark ? copy.themeLight : copy.themeDark;

  return (
    <div className={styles.controls}>
      <button
        className={styles.themeButton}
        type="button"
        aria-label={themeLabel}
        title={themeLabel}
        onClick={toggleTheme}
      >
        {isDark ? (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3.5" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M20.1 15.3A8.5 8.5 0 0 1 8.7 3.9 8.5 8.5 0 1 0 20.1 15.3Z" />
          </svg>
        )}
      </button>
      <button
        className={styles.languageLink}
        type="button"
        aria-label={copy.switchLanguage}
        title={copy.switchLanguage}
        onClick={toggleLocale}
      >
        {selectedLocale === "vi" ? "EN" : "VI"}
      </button>
    </div>
  );
}
