import Image from "next/image";
import Link from "next/link";
import styles from "./marketing.module.css";
import type { MarketingCopy } from "@/i18n/marketing-copy";
import type { Locale } from "@/lib/i18n";
import { readinessPath } from "@/lib/i18n";
import { AppearanceControls } from "@/components/ui/appearance-controls";

export function MarketingHeader({
  locale,
  copy,
  entryHref,
}: {
  locale: Locale;
  copy: MarketingCopy;
  entryHref?: string;
}) {
  const homeHref = locale === "en" ? "/en" : "/";

  return (
    <header className={styles.siteHeader}>
      <a className={styles.skipLink} href="#main-content">
        {copy.controls.skip}
      </a>
      <div className={styles.headerInner}>
        <Link
          className={styles.brandLink}
          href={homeHref}
          aria-label="Home Vision"
        >
          <Image
            className={styles.brandLogo}
            src="/brand/home-vision-logo-horizontal.svg"
            alt="Home Vision"
            width={300}
            height={94}
          />
        </Link>
        <nav className={styles.mainNav} aria-label={copy.controls.navLabel}>
          <a href="#how-it-works">{copy.nav.process}</a>
          <a href="#sample-brief">{copy.nav.brief}</a>
          <a href="#questions">{copy.nav.faq}</a>
        </nav>
        <AppearanceControls
          locale={locale}
          alternateHref={locale === "en" ? "/" : "/en"}
        />
        <Link className={styles.consoleLink} href="/console" prefetch={false}>
          {copy.nav.console}
        </Link>
        <Link
          className={styles.headerCta}
          href={entryHref ?? readinessPath(locale)}
          prefetch={false}
        >
          {copy.nav.cta}
        </Link>
      </div>
    </header>
  );
}
