import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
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
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy001"]}
        {index + 1}/{total}
      </p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        {question.title}
      </h1>
      <p className={styles.followupReason}>
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy002"]}
        {question.reason}
      </p>
      <p className={styles.followupNote}>
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy003"]}
      </p>
      <div className={styles.actions}>
        <button className={styles.primaryAction} type="button" onClick={onNext}>
          {isLast
            ? viRuntimeCopy["components_onboarding_homeDnaCompletion.copy004"]
            : viRuntimeCopy["components_onboarding_homeDnaCompletion.copy005"]}
        </button>
        <button className={styles.textButton} type="button" onClick={onBack}>
          {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy006"]}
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
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy007"]}
      </p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy008"]}
      </h1>
      <p>{viRuntimeCopy["components_onboarding_homeDnaCompletion.copy009"]}</p>
      <p className={styles.snapshotMeta}>
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy010"]}
        {snapshot.schemaVersion}
      </p>
      <button
        className={styles.primaryAction}
        type="button"
        onClick={onContinue}
      >
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy011"]}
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
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy012"]}
      </p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy013"]}
      </h1>
      <p>{viRuntimeCopy["components_onboarding_homeDnaCompletion.copy014"]}</p>
      <Link
        className={styles.primaryAction}
        href={`/projects/${projectId}/analysis`}
      >
        {viRuntimeCopy["components_onboarding_homeDnaCompletion.copy015"]}
      </Link>
    </section>
  );
}
