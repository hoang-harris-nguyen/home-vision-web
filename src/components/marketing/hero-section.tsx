import Image from "next/image";
import Link from "next/link";
import styles from "./marketing.module.css";
import type { MarketingCopy } from "@/i18n/marketing-copy";
import type { Locale } from "@/lib/i18n";
import { readinessPath } from "@/lib/i18n";

export function HeroSection({
  locale,
  copy,
  entryHref,
}: {
  locale: Locale;
  copy: MarketingCopy;
  entryHref?: string;
}) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{copy.hero.eyebrow}</p>
          <h1 id="hero-title">{copy.hero.title}</h1>
          <p className={styles.heroLead}>{copy.hero.lead}</p>
          <div className={styles.heroActions}>
            <Link
              className={styles.primaryButton}
              href={entryHref ?? readinessPath(locale)}
              prefetch={false}
            >
              {copy.nav.cta}
            </Link>
            <a className={styles.secondaryLink} href="#sample-brief">
              {copy.hero.secondary}
            </a>
          </div>
        </div>

        <figure className={styles.heroProof}>
          <div className={styles.productFrame}>
            <Image
              className={styles.heroImage}
              src="/images/clarify-needs-before-townhouse-design-v2.webp"
              alt={copy.hero.imageAlt}
              width={1536}
              height={1024}
              sizes="(max-width: 767px) 100vw, 48vw"
              preload
            />
          </div>
          <figcaption>{copy.hero.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
