import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import type { RefObject } from "react";
import styles from "./readiness.module.css";
import type { Locale } from "@/lib/i18n";
import { getReadinessContent } from "@/i18n/locales/vi/readiness";
import type { ReadinessResult } from "./readiness-model";
type ReadinessResultProps = {
  outcome: Exclude<
    ReadinessResult,
    {
      status: "incomplete";
    }
  >;
  locale: Locale;
  focusTargetRef: RefObject<HTMLElement | null>;
  onAdjust: () => void;
  onRestart: () => void;
  answerLabels: string[];
};
export function ReadinessResultView({
  outcome,
  locale,
  focusTargetRef,
  onAdjust,
  onRestart,
  answerLabels,
}: ReadinessResultProps) {
  const { outOfScope, ui } = getReadinessContent(locale);
  const homeHref = locale === "en" ? "/en" : "/";
  if (outcome.status === "qualified") {
    return (
      <section className={styles.resultPanel} aria-labelledby="result-title">
        <p className={styles.resultLabel}>{ui.resultLabel}</p>
        <h1
          id="result-title"
          ref={(node) => {
            focusTargetRef.current = node;
          }}
          tabIndex={-1}
        >
          {ui.qualifiedTitle}
        </h1>
        <p>{ui.qualifiedBody}</p>
        <dl className={styles.summaryList}>
          {answerLabels.map((answer, index) => (
            <div className={styles.summaryRow} key={ui.summaryNames[index]}>
              <dt>{ui.summaryNames[index]}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.valueGrid}>
          {ui.valueTitles.map((title, index) => (
            <article key={title}>
              <span>0{index + 1}</span>
              <h2>{title}</h2>
              <p>{ui.valueBodies[index]}</p>
            </article>
          ))}
        </div>
        <div className={styles.prototypeNotice}>{ui.prototype}</div>
        <div className={styles.resultActions}>
          {locale === "vi" ? (
            <Link className={styles.primaryAction} href="/auth/register">
              {viRuntimeCopy["components_readiness_readinessResult.copy001"]}
            </Link>
          ) : null}
          <Link
            className={
              locale === "vi" ? styles.textButton : styles.primaryAction
            }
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
      <h1
        id="result-title"
        ref={(node) => {
          focusTargetRef.current = node;
        }}
        tabIndex={-1}
      >
        {content.title}
      </h1>
      <p>{content.body}</p>
      <dl className={styles.summaryList}>
        {answerLabels.map((answer, index) => (
          <div className={styles.summaryRow} key={ui.summaryNames[index]}>
            <dt>{ui.summaryNames[index]}</dt>
            <dd>{answer}</dd>
          </div>
        ))}
      </dl>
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
