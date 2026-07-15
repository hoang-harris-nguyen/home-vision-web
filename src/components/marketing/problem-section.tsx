import styles from "@/app/landing-sections.module.css";
import type { MarketingCopy } from "@/content/marketing-copy";

export function ProblemSection({ copy }: { copy: MarketingCopy }) {
  return (
    <section className={styles.section} aria-labelledby="problem-title">
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="problem-title">{copy.problem.title}</h2>
          <p>{copy.problem.intro}</p>
        </div>
        <div className={styles.tensionList}>
          {copy.problem.items.map((tension) => (
            <article className={styles.tensionRow} key={tension.title}>
              <h3>{tension.title}</h3>
              <p>{tension.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
