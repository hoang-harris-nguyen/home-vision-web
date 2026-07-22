import Image from "next/image";
import Link from "next/link";
import styles from "./marketing-sections.module.css";
import type { MarketingCopy } from "@/i18n/marketing-copy";
import type { Locale } from "@/lib/i18n";
import { readinessPath } from "@/lib/i18n";

export function FinalCtaSection({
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
    <>
      <section className={styles.closingSection} id="get-started">
        <div className={styles.container}>
          <div className={styles.closingPanel}>
            <h2>{copy.closing.title}</h2>
            <div>
              <Link
                className={styles.closingButton}
                href={entryHref ?? readinessPath(locale)}
                prefetch={false}
              >
                {copy.nav.cta}
              </Link>
              <p>{copy.closing.note}</p>
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerGrid}`}>
          <Link href={homeHref} aria-label={copy.closing.homeLabel}>
            <Image
              className={styles.footerLogo}
              src="/brand/home-vision-logo-horizontal.svg"
              alt="Home Vision"
              width={300}
              height={94}
            />
          </Link>
          <nav aria-label={copy.closing.footerLabel}>
            <a href="#how-it-works">{copy.nav.process}</a>
            <a href="#sample-brief">{copy.nav.brief}</a>
            <a href="#scope">{copy.nav.scope}</a>
            <a href="#questions">{copy.nav.faq}</a>
          </nav>
          <p>{copy.closing.copyright}</p>
        </div>
      </footer>
    </>
  );
}
