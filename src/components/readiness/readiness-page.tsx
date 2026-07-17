import Link from "next/link";
import styles from "./readiness.module.css";
import type { Locale } from "@/lib/i18n";
import { AppearanceControls } from "@/components/ui/appearance-controls";
import { readinessPageCopy } from "@/i18n/locales/vi/readiness";
import { ReadinessCheck } from "./readiness-check";

export function ReadinessPageView({ locale }: { locale: Locale }) {
  const copy = readinessPageCopy[locale];
  const homeHref = locale === "en" ? "/en" : "/";
  const alternateHref = locale === "en" ? "/get-started" : "/en/get-started";

  return (
    <ReadinessCheck
      locale={locale}
      headerActions={
        <div className={styles.headerActions}>
          <AppearanceControls locale={locale} alternateHref={alternateHref} />
          <Link href={homeHref}>{copy.backHome}</Link>
        </div>
      }
    />
  );
}
