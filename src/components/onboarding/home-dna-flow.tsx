"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { stageNames } from "./home-dna-content";
import { HomeDnaStageFields } from "./home-dna-stage-fields";
import { HomeDnaSummaryView, LightResult } from "./home-dna-summary";
import {
  buildHomeDnaSummary,
  validateHomeDnaStage,
  type HomeDnaAnswers,
  type HomeDnaStage,
} from "./home-dna-model";
import styles from "./home-dna.module.css";
import { parseStoredHomeDna } from "./home-dna-storage";

const stages: HomeDnaStage[] = [
  "family",
  "lifestyle",
  "priorities",
  "site",
  "review",
];
const sessionKey = "home-vision-home-dna-v2-vi";

const stageCopy: Record<
  HomeDnaStage,
  { eyebrow: string; title: string; intro: string }
> = {
  family: {
    eyebrow: "Chặng 1 — Gia đình",
    title: "Gia đình và người cùng quyết định",
    intro: "Bắt đầu từ những người sẽ sống trong nhà, không cần thông tin định danh.",
  },
  lifestyle: {
    eyebrow: "Chặng 2 — Cách sống",
    title: "Cách gia đình sống",
    intro: "Những tình huống trong ngày giúp Home Vision tránh một danh sách phòng generic.",
  },
  priorities: {
    eyebrow: "Chặng 3 — Điều quan trọng",
    title: "Chọn điều cần được ưu tiên",
    intro: "Giới hạn ba ưu tiên giúp các lựa chọn sau này có căn cứ rõ ràng.",
  },
  site: {
    eyebrow: "Chặng 4 — Khu đất",
    title: "Đặt nhu cầu vào đúng phạm vi",
    intro: "Bạn có thể chọn ‘Chưa biết’; Home Vision sẽ giữ điều đó như một giả định cần xác minh.",
  },
  review: {
    eyebrow: "Chặng 5 — Kiểm tra lại",
    title: "Home Vision đang hiểu gì về gia đình bạn?",
    intro: "Hãy kiểm tra trước khi dùng thông tin này để phân tích. Bạn luôn có thể quay lại sửa.",
  },
};

export function HomeDnaFlow() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<HomeDnaAnswers>({});
  const [error, setError] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const currentStage = stages[step];
  const copy = stageCopy[currentStage];
  const summary = buildHomeDnaSummary(answers);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = parseStoredHomeDna(sessionStorage.getItem(sessionKey));
        if (stored) {
          setStep(stored.step);
          setAnswers(stored.answers);
          setShowResult(stored.showResult);
        }
      } catch {
        sessionStorage.removeItem(sessionKey);
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(
      sessionKey,
      JSON.stringify({ step, answers, showResult }),
    );
  }, [answers, hydrated, showResult, step]);

  function setAnswer<K extends keyof HomeDnaAnswers>(
    key: K,
    value: HomeDnaAnswers[K],
  ) {
    setAnswers((current) => ({ ...current, [key]: value }));
    setError("");
  }

  function moveTo(nextStep: number) {
    setStep(nextStep);
    setError("");
    window.setTimeout(() => headingRef.current?.focus(), 0);
  }

  function handleNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateHomeDnaStage(currentStage, answers);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }
    if (currentStage === "review") {
      setShowResult(true);
      window.setTimeout(
        () => document.getElementById("light-result-title")?.focus(),
        0,
      );
      return;
    }
    moveTo(Math.min(step + 1, stages.length - 1));
  }

  function restart() {
    sessionStorage.removeItem(sessionKey);
    setAnswers({});
    setShowResult(false);
    moveTo(0);
  }

  if (showResult) {
    return <LightResult summary={summary} onRestart={restart} />;
  }

  return (
    <section className={styles.flow} aria-labelledby="home-dna-stage-title">
      <nav className={styles.stageNav} aria-label="Tiến trình Home DNA">
        <ol>
          {stageNames.map((name, index) => (
            <li
              key={name}
              className={index === step ? styles.currentStage : undefined}
              aria-current={index === step ? "step" : undefined}
            >
              <span>{index + 1}</span>
              {name}
            </li>
          ))}
        </ol>
      </nav>

      <div className={styles.stageHeader}>
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h2 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
          {copy.title}
        </h2>
        <p>{copy.intro}</p>
      </div>

      <form onSubmit={handleNext} noValidate>
        {currentStage === "review" ? (
          <HomeDnaSummaryView summary={summary} />
        ) : (
          <HomeDnaStageFields
            stage={currentStage}
            answers={answers}
            setAnswer={setAnswer}
          />
        )}

        <p className={styles.error} role="alert" aria-live="polite">
          {error}
        </p>
        <div className={styles.actions}>
          {step > 0 ? (
            <button
              className={styles.textButton}
              type="button"
              onClick={() => moveTo(step - 1)}
            >
              Quay lại
            </button>
          ) : (
            <Link className={styles.textButton} href="/bat-dau">
              Về kiểm tra ban đầu
            </Link>
          )}
          <button className={styles.primaryAction} type="submit">
            {currentStage === "site"
              ? "Kiểm tra lại"
              : currentStage === "review"
                ? "Đúng, dùng thông tin này để phân tích"
                : "Tiếp tục"}
          </button>
        </div>
      </form>
      <p className={styles.saveNote} role="status">
        Câu trả lời được lưu tạm trong phiên trình duyệt này. Bạn có thể quay lại
        mà không cần nhập lại.
      </p>
    </section>
  );
}
