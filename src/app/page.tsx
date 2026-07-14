import { HeroSection } from "@/components/marketing/hero-section";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import styles from "./landing.module.css";

export default function Home() {
  return (
    <div className={styles.pageShell}>
      <MarketingHeader />
      <main id="noi-dung-chinh">
        <HeroSection />
      </main>
    </div>
  );
}
