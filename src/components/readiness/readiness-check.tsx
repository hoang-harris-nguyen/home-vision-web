"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import styles from "@/app/bat-dau/readiness.module.css";
import { readinessQuestions } from "./readiness-content";
import {
  evaluateReadiness,
  type ReadinessAnswers,
  type ReadinessResult,
} from "./readiness-model";
import { ReadinessResultView } from "./readiness-result";

const sessionKey = "home-vision-readiness-v1";

type StoredReadiness = {
  step: number;
  answers: ReadinessAnswers;
};

export function ReadinessCheck() {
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
            parsed.step < readinessQuestions.length &&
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
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(sessionKey, JSON.stringify({ step, answers }));
  }, [answers, hydrated, step]);

  useEffect(() => {
    if (!shouldMoveFocusRef.current) return;
    shouldMoveFocusRef.current = false;
    focusTargetRef.current?.focus();
  }, [outcome, step]);

  const question = readinessQuestions[step];
  const selectedValue = answers[question.id];

  function updateAnswer(value: string) {
    setAnswers((current) =>
      ({ ...current, [question.id]: value }) as ReadinessAnswers,
    );
    setError("");
  }

  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedValue) {
      setError("Hãy chọn một câu trả lời để tiếp tục.");
      return;
    }

    const result = evaluateReadiness(answers);
    if (result.status !== "incomplete") {
      shouldMoveFocusRef.current = true;
      setOutcome(result);
      return;
    }

    shouldMoveFocusRef.current = true;
    setStep((current) => Math.min(current + 1, readinessQuestions.length - 1));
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

  if (outcome && outcome.status !== "incomplete") {
    return (
      <ReadinessResultView
        outcome={outcome}
        focusTargetRef={focusTargetRef}
        onAdjust={goBack}
        onRestart={restart}
      />
    );
  }

  const helpId = `readiness-help-${question.id}`;
  return (
    <section className={styles.checkPanel} aria-labelledby="check-title">
      <div className={styles.checkHeader}>
        <div>
          <p className={styles.progressText}>
            Câu hỏi {step + 1} trong {readinessQuestions.length}
          </p>
          <h2 id="check-title">Kiểm tra mức độ phù hợp</h2>
        </div>
        <p>Câu trả lời chỉ được lưu tạm trong phiên trình duyệt này.</p>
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
                  onChange={(event) => updateAnswer(event.currentTarget.value)}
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
          {step > 0 ? (
            <button className={styles.textButton} type="button" onClick={goBack}>
              Quay lại
            </button>
          ) : (
            <Link className={styles.textButton} href="/">
              Về trang chủ
            </Link>
          )}
          <button className={styles.primaryAction} type="submit">
            {step === readinessQuestions.length - 1 ? "Xem kết quả" : "Tiếp tục"}
          </button>
        </div>
      </form>
    </section>
  );
}
