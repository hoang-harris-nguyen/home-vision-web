import Image from "next/image";
import styles from "@/app/landing-sections.module.css";
import type { MarketingCopy } from "@/content/marketing-copy";

export function PathsSection({ copy }: { copy: MarketingCopy }) {
  return (
    <section className={styles.section} aria-labelledby="paths-title">
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="paths-title">{copy.paths.title}</h2>
          <p>{copy.paths.intro}</p>
        </div>

        <div className={styles.pathGrid}>
          <article className={styles.pathKnown}>
            <div className={styles.pathCopy}>
              <h3>{copy.paths.known.title}</h3>
              <p>{copy.paths.known.body}</p>
            </div>
            <div className={styles.pathMedia}>
              <Image
                src="/images/phan-tich-khu-dat-truoc-thiet-ke-nha-pho-v2.webp"
                alt={copy.paths.known.alt}
                width={1536}
                height={1024}
                sizes="(max-width: 767px) 100vw, 52vw"
              />
            </div>
          </article>

          <article className={styles.pathUnknown}>
            <div className={styles.pathCopy}>
              <h3>{copy.paths.unknown.title}</h3>
              <p>{copy.paths.unknown.body}</p>
            </div>
            <div className={styles.pathMedia}>
              <Image
                src="/images/xac-dinh-tieu-chi-khu-dat-theo-nhu-cau-v2.webp"
                alt={copy.paths.unknown.alt}
                width={1536}
                height={1024}
                sizes="(max-width: 767px) 100vw, 40vw"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
