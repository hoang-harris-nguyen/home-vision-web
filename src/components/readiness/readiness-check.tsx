"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import { FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import styles from "./readiness.module.css";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import type { ProjectFlowStage } from "@/components/project-flow/project-stage-rail";
import type { Locale } from "@/lib/i18n";
import { getReadinessContent } from "@/i18n/locales/vi/readiness";
import {
  evaluateReadiness,
  type ReadinessAnswers,
  type ReadinessResult,
} from "./readiness-model";
import { ReadinessResultView } from "./readiness-result";
type StoredReadiness = {
  step: number;
  answers: ReadinessAnswers;
};
type ReadinessCheckProps = {
  locale?: Locale;
  headerActions?: ReactNode;
};
export function ReadinessCheck({
  locale = "vi",
  headerActions,
}: ReadinessCheckProps) {
  const { questions, ui } = getReadinessContent(locale);
  const sessionKey = `home-vision-readiness-v1-${locale}`;
  const homeHref = locale === "en" ? "/en" : "/";
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<ReadinessAnswers>({});
  const [outcome, setOutcome] = useState<ReadinessResult | null>(null);
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const focusTargetRef = useRef<HTMLElement | null>(null);
  const shouldMoveFocusRef = useRef(false);
  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      try {
        const stored = sessionStorage.getItem(sessionKey);
        if (stored) {
          const parsed = JSON.parse(stored) as StoredReadiness;
          if (
            Number.isInteger(parsed.step) &&
            parsed.step >= 0 &&
            parsed.step < questions.length &&
            parsed.answers
          ) {
            setStep(parsed.step);
            setAnswers(parsed.answers);
            const restoredOutcome = evaluateReadiness(parsed.answers);
            if (restoredOutcome.status !== "incomplete") {
              setOutcome(restoredOutcome);
            }
          }
        }
      } catch {
        sessionStorage.removeItem(sessionKey);
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(restoreTimer);
  }, [questions.length, sessionKey]);
  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(sessionKey, JSON.stringify({ step, answers }));
  }, [answers, hydrated, sessionKey, step]);
  useEffect(() => {
    if (!shouldMoveFocusRef.current) return;
    shouldMoveFocusRef.current = false;
    focusTargetRef.current?.focus();
  }, [outcome, step]);
  const question = questions[step];
  const selectedValue = answers[question.id];
  function updateAnswer(value: string) {
    setAnswers(
      (current) => ({ ...current, [question.id]: value }) as ReadinessAnswers,
    );
    setError("");
  }
  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedValue) {
      setError(ui.required);
      return;
    }
    const result = evaluateReadiness(answers);
    if (result.status !== "incomplete") {
      shouldMoveFocusRef.current = true;
      setOutcome(result);
      return;
    }
    shouldMoveFocusRef.current = true;
    setStep((current) => Math.min(current + 1, questions.length - 1));
  }
  function goBack() {
    setError("");
    if (outcome) {
      shouldMoveFocusRef.current = true;
      setOutcome(null);
      return;
    }
    shouldMoveFocusRef.current = true;
    setStep((current) => Math.max(0, current - 1));
  }
  function restart() {
    sessionStorage.removeItem(sessionKey);
    shouldMoveFocusRef.current = true;
    setAnswers({});
    setOutcome(null);
    setError("");
    setStep(0);
  }
  function handleProjectCreated(projectId: string) {
    sessionStorage.removeItem(sessionKey);
    window.location.assign(
      `/projects/${encodeURIComponent(projectId)}/home-dna`,
    );
  }
  const answerLabels = questions.flatMap((item) => {
    const answer = answers[item.id];
    const option = item.options.find((candidate) => candidate.value === answer);
    return option ? [option.label] : [];
  });
  const activeStage = outcome ? 3 : step;
  const stages: ProjectFlowStage[] = ui.stageNames.map((label, index) => ({
    id: String(index),
    label,
    status:
      index < activeStage
        ? "complete"
        : index === activeStage
          ? "current"
          : "upcoming",
  }));
  const reflection = (
    <div className={styles.reflection}>
      <p className={styles.reflectionEyebrow}>Reflection</p>
      {answerLabels.length > 0 ? (
        <ul>
          {answerLabels.map((answer) => (
            <li key={answer}>{answer}</li>
          ))}
        </ul>
      ) : (
        <p>{ui.reflectionEmpty}</p>
      )}
      <p className={styles.reflectionNote}>{ui.reflectionNote}</p>
    </div>
  );
  const shellProps = {
    homeHref,
    homeLabel:
      locale === "vi"
        ? viRuntimeCopy["components_readiness_readinessCheck.copy001"]
        : "Home Vision home",
    stages,
    stageLabel: ui.stageLabel,
    reflection,
    reflectionLabel: ui.reflectionLabel,
    boundary: <ConceptBoundary locale={locale} />,
    headerActions,
    lang: locale,
  };
  if (outcome && outcome.status !== "incomplete") {
    return (
      <ProjectFlowShell {...shellProps}>
        <ReadinessResultView
          outcome={outcome}
          locale={locale}
          focusTargetRef={focusTargetRef}
          onAdjust={goBack}
          onRestart={restart}
          answerLabels={answerLabels}
          onProjectCreated={handleProjectCreated}
        />
      </ProjectFlowShell>
    );
  }
  const helpId = `readiness-help-${question.id}`;
  return (
    <ProjectFlowShell {...shellProps}>
      <section className={styles.checkPanel} aria-labelledby="check-title">
        <div className={styles.checkHeader}>
          <div>
            <p className={styles.progressText}>
              {ui.progress(step + 1, questions.length)}
            </p>
            <h1 id="check-title">{ui.title}</h1>
          </div>
          <p>{ui.storageNote}</p>
        </div>

        <form onSubmit={submitAnswer} noValidate>
          <fieldset aria-describedby={helpId}>
            <legend
              ref={(node) => {
                focusTargetRef.current = node;
              }}
              tabIndex={-1}
            >
              {question.legend}
            </legend>
            <p className={styles.questionHelp} id={helpId}>
              {question.help}
            </p>
            <div className={styles.optionList}>
              {question.options.map((option) => (
                <label className={styles.option} key={option.value}>
                  <input
                    type="radio"
                    name={question.id}
                    value={option.value}
                    aria-label={option.label}
                    aria-describedby={`${question.id}-${option.value}-description`}
                    checked={selectedValue === option.value}
                    onChange={(event) =>
                      updateAnswer(event.currentTarget.value)
                    }
                  />
                  <span>
                    <strong>{option.label}</strong>
                    <small id={`${question.id}-${option.value}-description`}>
                      {option.description}
                    </small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <p className={styles.formError} role="alert" aria-live="polite">
            {error}
          </p>
          <div className={styles.formActions}>
            <button className={styles.primaryAction} type="submit">
              {step === questions.length - 1 ? ui.result : ui.continue}
            </button>
            {step > 0 ? (
              <button
                className={styles.textButton}
                type="button"
                onClick={goBack}
              >
                {ui.back}
              </button>
            ) : (
              <Link className={styles.textButton} href={homeHref}>
                {ui.home}
              </Link>
            )}
          </div>
        </form>
      </section>
    </ProjectFlowShell>
  );
}
