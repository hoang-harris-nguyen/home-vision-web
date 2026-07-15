import styles from "@/app/landing-sections.module.css";
import type { MarketingCopy } from "@/content/marketing-copy";

export function FaqSection({ copy }: { copy: MarketingCopy }) {
  return (
    <section
      className={styles.section}
      id="questions"
      aria-labelledby="faq-title"
    >
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="faq-title">{copy.faq.title}</h2>
          <p>{copy.faq.intro}</p>
        </div>
        <div className={styles.faqList}>
          {copy.faq.items.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
