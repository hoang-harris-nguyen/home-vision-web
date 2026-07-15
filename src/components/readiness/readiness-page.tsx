import Image from "next/image";
import Link from "next/link";
import styles from "@/app/bat-dau/readiness.module.css";
import type { Locale } from "@/lib/i18n";
import { AppearanceControls } from "@/components/ui/appearance-controls";
import { readinessPageCopy } from "./readiness-content";
import { ReadinessCheck } from "./readiness-check";

export function ReadinessPageView({ locale }: { locale: Locale }) {
  const copy = readinessPageCopy[locale];
  const homeHref = locale === "en" ? "/en" : "/";
  const alternateHref = locale === "en" ? "/bat-dau" : "/en/get-started";

  return (
    <div className={styles.pageShell} lang={locale}>
      <a className={styles.skipLink} href="#main-content">
        {copy.skip}
      </a>
      <header className={styles.siteHeader}>
        <Link href={homeHref} aria-label={copy.homeLabel}>
          <Image
            className={styles.logo}
            src="/brand/home-vision-logo-horizontal.svg"
            alt="Home Vision"
            width={300}
            height={94}
            priority
          />
        </Link>
        <div className={styles.headerActions}>
          <AppearanceControls locale={locale} alternateHref={alternateHref} />
          <Link href={homeHref}>{copy.backHome}</Link>
        </div>
      </header>

      <main className={styles.main} id="main-content">
        <div className={styles.intro}>
          <p>{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </div>

        <ReadinessCheck locale={locale} />

        <aside className={styles.boundary} aria-labelledby="readiness-boundary-title">
          <h2 id="readiness-boundary-title">{copy.boundaryTitle}</h2>
          <p>{copy.boundary}</p>
        </aside>
      </main>
    </div>
  );
}
