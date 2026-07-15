import styles from "@/app/landing-sections.module.css";
import type { MarketingCopy } from "@/content/marketing-copy";

export function ChangeSection({ copy }: { copy: MarketingCopy }) {
  return (
    <section className={styles.section} aria-labelledby="change-title">
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="change-title">{copy.change.title}</h2>
          <p>{copy.change.intro}</p>
        </div>

        <div className={styles.changeObject}>
          <div className={styles.changeRequest}>
            <p>{copy.change.requestLabel}</p>
            <blockquote>{copy.change.request}</blockquote>
            <small>{copy.change.note}</small>
          </div>
          <dl className={styles.changeDetails}>
            {copy.change.details.map(([term, description]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
