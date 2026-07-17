import styles from "./marketing-sections.module.css";
import type { MarketingCopy } from "@/i18n/marketing-copy";

export function ScopeSection({ copy }: { copy: MarketingCopy }) {
  return (
    <section
      className={`${styles.section} ${styles.paperSection}`}
      id="scope"
      aria-labelledby="scope-title"
    >
      <div className={`${styles.container} ${styles.scopeGrid}`}>
        <div className={styles.explorerPanel}>
          <div>
            <h2 id="scope-title">{copy.scope.title}</h2>
            <p>{copy.scope.intro}</p>
          </div>
          <div className={styles.explorerGrid}>
            {copy.scope.items.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>

        <aside
          className={styles.boundaryPanel}
          aria-labelledby="boundary-title"
        >
          <div>
            <h2 id="boundary-title">{copy.scope.boundaryTitle}</h2>
            <p>{copy.scope.boundaryIntro}</p>
          </div>
          <ul>
            {copy.scope.boundaries.map((boundary) => (
              <li key={boundary}>{boundary}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
