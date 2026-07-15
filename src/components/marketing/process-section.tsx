import styles from "@/app/landing-sections.module.css";
import type { MarketingCopy } from "@/content/marketing-copy";

export function ProcessSection({ copy }: { copy: MarketingCopy }) {
  return (
    <section
      className={`${styles.section} ${styles.paperSection}`}
      id="how-it-works"
      aria-labelledby="process-title"
    >
      <div className={`${styles.container} ${styles.processGrid}`}>
        <div className={styles.processStatement}>
          <h2 id="process-title">{copy.process.title}</h2>
          <p>{copy.process.statement}</p>
        </div>
        <ol className={styles.processList}>
          {copy.process.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
