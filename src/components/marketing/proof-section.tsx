import Image from "next/image";
import styles from "@/app/landing-sections.module.css";
import type { MarketingCopy } from "@/content/marketing-copy";

export function ProofSection({ copy }: { copy: MarketingCopy }) {
  return (
    <section
      className={`${styles.section} ${styles.paperSection}`}
      id="sample-brief"
      aria-labelledby="proof-title"
    >
      <div className={`${styles.container} ${styles.proofGrid}`}>
        <div className={styles.proofCopy}>
          <p className={styles.eyebrow}>{copy.proof.eyebrow}</p>
          <h2 id="proof-title">{copy.proof.title}</h2>
          <p>{copy.proof.intro}</p>
          <ul>
            {copy.proof.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className={styles.syntheticNote}>{copy.proof.note}</p>
        </div>
        <figure className={styles.proofMedia}>
          <Image
            src="/images/home-vision-brief-lam-ro-nhu-cau-v2.webp"
            alt={copy.proof.alt}
            width={1536}
            height={1024}
            sizes="(max-width: 767px) 100vw, 62vw"
          />
          <figcaption>{copy.proof.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
