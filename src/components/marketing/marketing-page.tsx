import { getMarketingCopy } from "@/content/marketing-copy";
import type { Locale } from "@/lib/i18n";
import { ChangeSection } from "./change-section";
import { FaqSection } from "./faq-section";
import { FinalCtaSection } from "./final-cta-section";
import { HeroSection } from "./hero-section";
import { MarketingHeader } from "./marketing-header";
import { PathsSection } from "./paths-section";
import { ProblemSection } from "./problem-section";
import { ProcessSection } from "./process-section";
import { ProofSection } from "./proof-section";
import { ScopeSection } from "./scope-section";
import { SeoJsonLd } from "./seo-json-ld";
import styles from "@/app/landing.module.css";

export function MarketingPage({ locale }: { locale: Locale }) {
  const copy = getMarketingCopy(locale);

  return (
    <div className={styles.pageShell} lang={locale}>
      <SeoJsonLd locale={locale} />
      <MarketingHeader locale={locale} copy={copy} />
      <main id="main-content">
        <HeroSection locale={locale} copy={copy} />
        <ProblemSection copy={copy} />
        <ProcessSection copy={copy} />
        <PathsSection copy={copy} />
        <ProofSection copy={copy} />
        <ChangeSection copy={copy} />
        <ScopeSection copy={copy} />
        <FaqSection copy={copy} />
        <FinalCtaSection locale={locale} copy={copy} />
      </main>
    </div>
  );
}
