import { homeDnaConfirmationCopy } from "@/i18n/locales/vi/home-dna";
import Link from "next/link";
import type { Ref } from "react";
import type {
  ConfirmedHomeDnaSnapshot,
  HomeDnaFollowup,
} from "./home-dna-model";
import styles from "./home-dna.module.css";
export function HomeDnaFollowupView({
  question,
  index,
  total,
  onNext,
  onBack,
  headingRef,
}: {
  question: HomeDnaFollowup;
  index: number;
  total: number;
  onNext: () => void;
  onBack: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const isLast = index === total - 1;
  return (
    <section className={styles.followup}>
      <p className={styles.eyebrow}>
        {homeDnaConfirmationCopy.followupLabel}
        {index + 1}/{total}
      </p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        {question.title}
      </h1>
      <p className={styles.followupReason}>
        {homeDnaConfirmationCopy.followupReason}
        {question.reason}
      </p>
      <p className={styles.followupNote}>
        {homeDnaConfirmationCopy.followupNote}
      </p>
      <div className={styles.actions}>
        <button className={styles.primaryAction} type="button" onClick={onNext}>
          {isLast
            ? homeDnaConfirmationCopy.finishFollowups
            : homeDnaConfirmationCopy.nextFollowup}
        </button>
        <button className={styles.textButton} type="button" onClick={onBack}>
          {homeDnaConfirmationCopy.backToReview}
        </button>
      </div>
    </section>
  );
}
export function HomeDnaConfirmedView({
  snapshot,
  headingRef,
  onContinue,
}: {
  snapshot: ConfirmedHomeDnaSnapshot;
  headingRef: Ref<HTMLHeadingElement>;
  onContinue: () => void;
}) {
  return (
    <section className={styles.handoff} aria-labelledby="home-dna-stage-title">
      <p className={styles.eyebrow}>
        {homeDnaConfirmationCopy.confirmedEyebrow}
      </p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        {homeDnaConfirmationCopy.confirmedTitle}
      </h1>
      <p>{homeDnaConfirmationCopy.confirmedBody}</p>
      <p className={styles.snapshotMeta}>
        {homeDnaConfirmationCopy.schemaLabel}
        {snapshot.schemaVersion}
      </p>
      <button
        className={styles.primaryAction}
        type="button"
        onClick={onContinue}
      >
        {homeDnaConfirmationCopy.continueToBoundary}
      </button>
    </section>
  );
}
export function HomeDnaHandoff({
  projectId,
  headingRef,
}: {
  projectId: string;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  return (
    <section className={styles.handoff} aria-labelledby="home-dna-stage-title">
      <p className={styles.eyebrow}>
        {homeDnaConfirmationCopy.boundaryEyebrow}
      </p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        {homeDnaConfirmationCopy.boundaryTitle}
      </h1>
      <p>{homeDnaConfirmationCopy.boundaryBody}</p>
      <Link
        className={styles.primaryAction}
        href={`/projects/${projectId}/analysis`}
      >
        {homeDnaConfirmationCopy.startAnalysis}
      </Link>
    </section>
  );
}
