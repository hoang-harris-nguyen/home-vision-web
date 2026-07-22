"use client";

import { getMarketingCopy } from "@/i18n/marketing-copy";
import type { Locale } from "@/lib/i18n";
import { useLocalePreference } from "@/lib/locale-preference";
import { ChangeSection } from "./change-section";
import { FaqSection } from "./faq-section";
import { FinalCtaSection } from "./final-cta-section";
import { HeroSection } from "./hero-section";
import { PathsSection } from "./paths-section";
import { MarketingHeader } from "./marketing-header";
import { ProblemSection } from "./problem-section";
import { ProcessSection } from "./process-section";
import { ProofSection } from "./proof-section";
import { ScopeSection } from "./scope-section";
import { SeoJsonLd } from "./seo-json-ld";
import styles from "./marketing.module.css";

export function MarketingPage({
  locale,
  entryHref,
}: {
  locale: Locale;
  entryHref?: string;
}) {
  const activeLocale = useLocalePreference(locale);
  const copy = getMarketingCopy(activeLocale);

  return (
    <div className={styles.pageShell} lang={activeLocale}>
      <SeoJsonLd locale={activeLocale} />
      <MarketingHeader locale={activeLocale} copy={copy} entryHref={entryHref} />
      <main id="main-content">
        <HeroSection locale={activeLocale} copy={copy} entryHref={entryHref} />
        <ProblemSection copy={copy} />
        <ProcessSection copy={copy} />
        <PathsSection copy={copy} />
        <ProofSection copy={copy} />
        <ChangeSection copy={copy} />
        <ScopeSection copy={copy} />
        <FaqSection copy={copy} />
        <FinalCtaSection locale={activeLocale} copy={copy} entryHref={entryHref} />
      </main>
    </div>
  );
}
