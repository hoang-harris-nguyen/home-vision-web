import { ChangeSection } from "@/components/marketing/change-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { FinalCtaSection } from "@/components/marketing/final-cta-section";
import { HeroSection } from "@/components/marketing/hero-section";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { PathsSection } from "@/components/marketing/paths-section";
import { ProblemSection } from "@/components/marketing/problem-section";
import { ProcessSection } from "@/components/marketing/process-section";
import { ProofSection } from "@/components/marketing/proof-section";
import { ScopeSection } from "@/components/marketing/scope-section";
import { SeoJsonLd } from "@/components/marketing/seo-json-ld";
import styles from "./landing.module.css";

export default function Home() {
  return (
    <div className={styles.pageShell}>
      <SeoJsonLd />
      <MarketingHeader />
      <main id="noi-dung-chinh">
        <HeroSection />
        <ProblemSection />
        <ProcessSection />
        <PathsSection />
        <ProofSection />
        <ChangeSection />
        <ScopeSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
    </div>
  );
}
