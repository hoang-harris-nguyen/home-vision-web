import Link from "next/link";
import type { RefObject } from "react";
import styles from "@/app/bat-dau/readiness.module.css";
import type { Locale } from "@/lib/i18n";
import { getReadinessContent } from "./readiness-content";
import type { ReadinessResult } from "./readiness-model";

type ReadinessResultProps = {
  outcome: Exclude<ReadinessResult, { status: "incomplete" }>;
  locale: Locale;
  focusTargetRef: RefObject<HTMLElement | null>;
  onAdjust: () => void;
  onRestart: () => void;
};

export function ReadinessResultView({
  outcome,
  locale,
  focusTargetRef,
  onAdjust,
  onRestart,
}: ReadinessResultProps) {
  const { outOfScope, ui } = getReadinessContent(locale);
  const homeHref = locale === "en" ? "/en" : "/";

  if (outcome.status === "qualified") {
    return (
      <section className={styles.resultPanel} aria-labelledby="result-title">
        <p className={styles.resultLabel}>{ui.resultLabel}</p>
        <h2
          id="result-title"
          ref={(node) => {
            focusTargetRef.current = node;
          }}
          tabIndex={-1}
        >
          {ui.qualifiedTitle}
        </h2>
        <p>{ui.qualifiedBody}</p>
        <div className={styles.prototypeNotice}>{ui.prototype}</div>
        <div className={styles.resultActions}>
          {locale === "vi" ? (
            <Link className={styles.primaryAction} href="/bat-dau/home-dna">
              Bắt đầu làm rõ nhu cầu
            </Link>
          ) : null}
          <Link
            className={locale === "vi" ? styles.textButton : styles.primaryAction}
            href={`${homeHref}#sample-brief`}
          >
            {ui.sampleBrief}
          </Link>
          <button
            className={styles.textButton}
            type="button"
            onClick={onRestart}
          >
            {ui.restart}
          </button>
        </div>
      </section>
    );
  }

  const content = outOfScope[outcome.reason];
  return (
    <section className={styles.resultPanel} aria-labelledby="result-title">
      <p className={styles.resultLabel}>{ui.resultLabel}</p>
      <h2
        id="result-title"
        ref={(node) => {
          focusTargetRef.current = node;
        }}
        tabIndex={-1}
      >
        {content.title}
      </h2>
      <p>{content.body}</p>
      <div className={styles.guidance}>{content.guidance}</div>
      <div className={styles.resultActions}>
        <button
          className={styles.primaryAction}
          type="button"
          onClick={onAdjust}
        >
          {ui.adjust}
        </button>
        <Link className={styles.textButton} href={homeHref}>
          {ui.home}
        </Link>
      </div>
    </section>
  );
}
