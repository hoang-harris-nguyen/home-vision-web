"use client";

import Link from "next/link";
import styles from "./readiness.module.css";
import type { Locale } from "@/lib/i18n";
import { readinessPageCopy } from "@/i18n/locales/vi/readiness";
import { ReadinessCheck } from "./readiness-check";
import { useLocalePreference } from "@/lib/locale-preference";

export function ReadinessPageView({ locale }: { locale: Locale }) {
  const activeLocale = useLocalePreference(locale);
  const copy = readinessPageCopy[activeLocale];
  const homeHref = activeLocale === "en" ? "/en" : "/";

  return (
    <ReadinessCheck
      locale={activeLocale}
      headerActions={
        <div className={styles.headerActions}>
          <Link href={homeHref}>{copy.backHome}</Link>
        </div>
      }
    />
  );
}
