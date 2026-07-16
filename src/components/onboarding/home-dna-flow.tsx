"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import { stageNames } from "./home-dna-content";
import {
  HomeDnaConfirmedView,
  HomeDnaFollowupView,
  HomeDnaHandoff,
} from "./home-dna-completion";
import { HomeDnaStageFields } from "./home-dna-stage-fields";
import { HomeDnaPriorityStage } from "./home-dna-priority-stage";
import {
  HomeDnaSiteStage,
  type SiteSubstep,
} from "./home-dna-site-stage";
import {
  buildHomeDnaSummary,
  buildConditionalFollowups,
  createConfirmedHomeDnaSnapshot,
  validateHomeDnaStage,
  type HomeDnaAnswers,
  type ConfirmedHomeDnaSnapshot,
  type HomeDnaEditSection,
  type HomeDnaStage,
  type HomeDnaValidation,
  type PrioritySubstep,
} from "./home-dna-model";
import { HomeDnaSummaryView } from "./home-dna-summary";
import { parseStoredHomeDna } from "./home-dna-storage";
import styles from "./home-dna.module.css";

const stages: HomeDnaStage[] = [
  "family",
  "lifestyle",
  "priorities",
  "site",
  "review",
];
const sessionKey = (projectId: string) =>
  `home-vision:home-dna:v2:${encodeURIComponent(projectId)}`;

const stageCopy: Record<
  HomeDnaStage,
  { eyebrow: string; title: string; intro: string }
> = {
  family: {
    eyebrow: "Home DNA · Chặng 1/5",
    title: "Gia đình",
    intro:
      "Hiểu cấu trúc gia đình mà không thu thập danh tính không cần thiết.",
  },
  lifestyle: {
    eyebrow: "Home DNA · Chặng 2/5",
    title: "Cách sống",
    intro: "Hỏi về đời sống trước khi hỏi về phòng.",
  },
  priorities: {
    eyebrow: "Home DNA · Chặng 3/5",
    title: "Điều quan trọng",
    intro: "Bắt đầu rộng, sau đó làm rõ ba ưu tiên chính.",
  },
  site: {
    eyebrow: "Home DNA · Chặng 4/5",
    title: "Khu đất và phạm vi",
    intro: "Đã có đất và chưa có đất đều là trạng thái hợp lệ.",
  },
  review: {
    eyebrow: "Home DNA · Chặng 5/5",
    title: "Home Vision đang hiểu gì?",
    intro: "Kiểm tra từng nhóm trước khi dùng thông tin này để phân tích.",
  },
};

type HomeDnaFlowProps = { projectId?: string };
type FlowView = "STAGE" | "FOLLOWUP" | "CONFIRMED" | "HANDOFF";

export function HomeDnaFlow({ projectId = "demo-townhouse" }: HomeDnaFlowProps) {
  return <HomeDnaFlowSession key={projectId} projectId={projectId} />;
}

function HomeDnaFlowSession({ projectId }: { projectId: string }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<HomeDnaAnswers>({});
  const [error, setError] = useState<Extract<HomeDnaValidation, { valid: false }> | null>(
    null,
  );
  const [hydratedProjectId, setHydratedProjectId] = useState<string | null>(null);
  const [prioritySubstep, setPrioritySubstep] =
    useState<PrioritySubstep>("SELECT");
  const [siteSubstep, setSiteSubstep] = useState<SiteSubstep>("MODE");
  const [view, setView] = useState<FlowView>("STAGE");
  const [followupIndex, setFollowupIndex] = useState(0);
  const [confirmedSnapshot, setConfirmedSnapshot] =
    useState<ConfirmedHomeDnaSnapshot | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const currentStage = stages[step];
  const copy =
    currentStage === "site" && siteSubstep === "DETAILS"
      ? {
          eyebrow: "Home DNA · Chặng 4/5 · Bước 2/2",
          title: answers.siteMode === "known" ? "Thông tin khu đất" : "Phạm vi tìm kiếm",
          intro:
            "Chỉ hỏi dữ liệu ảnh hưởng trực tiếp đến concept. Có thể chọn ‘Chưa biết’.",
        }
      : currentStage === "priorities" && prioritySubstep === "CLASSIFY"
      ? {
          eyebrow: "Home DNA · Chặng 3/5 · Bước 2/2",
          title: "Chọn top 3 và mức linh hoạt",
          intro: "Thứ tự và mức linh hoạt là hai quyết định riêng biệt.",
        }
      : stageCopy[currentStage];
  const summary = buildHomeDnaSummary(answers);
  const followups = buildConditionalFollowups(answers);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = parseStoredHomeDna(
        sessionStorage.getItem(sessionKey(projectId)),
      );
      if (stored) {
        setStep(stored.step);
        setAnswers(stored.answers);
        setPrioritySubstep(stored.prioritySubstep);
        setSiteSubstep(stored.siteSubstep);
        setView(stored.view);
        setFollowupIndex(stored.followupIndex);
        if (stored.view !== "STAGE") {
          setConfirmedSnapshot(createConfirmedHomeDnaSnapshot(stored.answers));
        }
      }
      setHydratedProjectId(projectId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [projectId]);

  useEffect(() => {
    if (hydratedProjectId !== projectId) return;
    sessionStorage.setItem(
      sessionKey(projectId),
      JSON.stringify({
        schemaVersion: 2,
        step,
        prioritySubstep,
        siteSubstep,
        view,
        followupIndex,
        answers,
      }),
    );
  }, [answers, followupIndex, hydratedProjectId, prioritySubstep, projectId, siteSubstep, step, view]);

  function setAnswer<K extends keyof HomeDnaAnswers>(
    key: K,
    value: HomeDnaAnswers[K],
  ) {
    setAnswers((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  function moveTo(nextStep: number) {
    setStep(nextStep);
    setError(null);
    window.setTimeout(() => headingRef.current?.focus(), 0);
  }

  function handleNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (currentStage === "site" && siteSubstep === "MODE") {
      if (!answers.siteMode) {
        setError({
          valid: false,
          field: "site-mode",
          message: "Chọn tình trạng khu đất để tiếp tục.",
        });
        return;
      }
      setSiteSubstep("DETAILS");
      setError(null);
      window.setTimeout(() => headingRef.current?.focus(), 0);
      return;
    }
    const validation = validateHomeDnaStage(
      currentStage,
      answers,
      currentStage === "priorities" ? prioritySubstep : undefined,
    );
    if (!validation.valid) {
      setError(validation);
      return;
    }
    if (currentStage === "priorities" && prioritySubstep === "SELECT") {
      setPrioritySubstep("CLASSIFY");
      setError(null);
      window.setTimeout(() => headingRef.current?.focus(), 0);
      return;
    }
    if (currentStage === "review") {
      setConfirmedSnapshot(createConfirmedHomeDnaSnapshot(answers));
      setFollowupIndex(0);
      setView(followups.length ? "FOLLOWUP" : "CONFIRMED");
      window.setTimeout(() => headingRef.current?.focus(), 0);
      return;
    }
    moveTo(Math.min(step + 1, stages.length - 1));
  }

  const shellStages = stageNames.map((label, index) => ({
    id: stages[index],
    label,
    status: (index < step
      ? "complete"
      : index === step
        ? "current"
        : "upcoming") as "complete" | "current" | "upcoming",
    detail: index < step ? "Đã hoàn tất" : index === step ? "Đang thực hiện" : undefined,
  }));

  const reflection = (
    <div className={styles.reflectionPanelContent}>
      <p className={styles.reflectionKicker}>Reflection · Có thể sửa</p>
      <dl className={styles.reflectionMetrics}>
        <div>
          <dt>Gia đình</dt>
          <dd>{answers.householdSize ? "Đã ghi nhận" : "Chưa rõ"}</dd>
        </div>
        <div>
          <dt>Cách sống</dt>
          <dd>{answers.routines?.length ?? 0} tín hiệu</dd>
        </div>
        <div>
          <dt>Top priorities</dt>
          <dd>{answers.topPriorities?.length ?? 0}/3</dd>
        </div>
        <div>
          <dt>Khu đất</dt>
          <dd>
            {answers.siteMode === "known"
              ? "Đã có đất"
              : answers.siteMode === "unknown"
                ? "Chưa có đất"
                : "Chưa rõ"}
          </dd>
        </div>
      </dl>
      <div className={styles.reflectionInsight}>
        <strong>Điểm đang được kiểm tra</strong>
        <p>{summary.insight.body}</p>
      </div>
    </div>
  );

  function editSummary(section: HomeDnaEditSection) {
    const target = stages.indexOf(section);
    if (section === "priorities") setPrioritySubstep("CLASSIFY");
    if (section === "site") setSiteSubstep("DETAILS");
    setView("STAGE");
    moveTo(target);
  }

  function advanceFollowup() {
    if (followupIndex < followups.length - 1) {
      setFollowupIndex((current) => current + 1);
    } else {
      setView("CONFIRMED");
    }
    window.setTimeout(() => headingRef.current?.focus(), 0);
  }

  return (
    <ProjectFlowShell
      homeHref="/"
      homeLabel="Trang chủ Home Vision"
      stages={shellStages}
      stageLabel="Tiến trình Home DNA"
      reflection={reflection}
      reflectionLabel="Home Vision đang hiểu"
      boundary={<ConceptBoundary />}
      projectName="Nhà phố của gia đình"
      saveStatus="Bản nháp tạm trong phiên"
      lang="vi"
    >
      {view === "FOLLOWUP" && followups[followupIndex] ? (
        <HomeDnaFollowupView
          question={followups[followupIndex]}
          index={followupIndex}
          total={followups.length}
          onNext={advanceFollowup}
          onBack={() => {
            setView("STAGE");
            moveTo(stages.indexOf("review"));
          }}
          headingRef={headingRef}
        />
      ) : view === "CONFIRMED" && confirmedSnapshot ? (
        <HomeDnaConfirmedView
          snapshot={confirmedSnapshot}
          headingRef={headingRef}
          onContinue={() => {
            setView("HANDOFF");
            window.setTimeout(() => headingRef.current?.focus(), 0);
          }}
        />
      ) : view === "HANDOFF" ? (
        <HomeDnaHandoff projectId={projectId} headingRef={headingRef} />
      ) : (
      <section className={styles.flow} aria-labelledby="home-dna-stage-title">
        <header className={styles.stageHeader}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
            {copy.title}
          </h1>
          <p>{copy.intro}</p>
        </header>

        <form onSubmit={handleNext} noValidate>
          {currentStage === "priorities" ? (
            <HomeDnaPriorityStage
              answers={answers}
              substep={prioritySubstep}
              setAnswer={setAnswer}
              errorField={error?.field}
              errorId="home-dna-stage-error"
            />
          ) : currentStage === "site" ? (
            <HomeDnaSiteStage
              answers={answers}
              substep={siteSubstep}
              setAnswer={setAnswer}
              errorField={error?.field}
              errorId="home-dna-stage-error"
            />
          ) : currentStage === "review" ? (
            <HomeDnaSummaryView summary={summary} onEdit={editSummary} />
          ) : (
            <HomeDnaStageFields
              stage={currentStage}
              answers={answers}
              setAnswer={setAnswer}
              errorField={error?.field}
              errorId="home-dna-stage-error"
            />
          )}
          <p
            className={styles.error}
            id="home-dna-stage-error"
            role="alert"
            aria-live="polite"
          >
            {error?.message}
          </p>
          <div className={styles.actions}>
            <button className={styles.primaryAction} type="submit">
              {currentStage === "priorities" && prioritySubstep === "SELECT"
                ? "Sắp xếp và phân loại"
                : currentStage === "site" && siteSubstep === "MODE"
                  ? "Mô tả phạm vi"
                  : currentStage === "site"
                    ? "Kiểm tra lại"
                : currentStage === "review"
                  ? "Đúng, dùng thông tin này để phân tích"
                  : "Tiếp tục"}
            </button>
            {step > 0 ? (
              <button
                className={styles.textButton}
                type="button"
                onClick={() => {
                  if (currentStage === "site" && siteSubstep === "DETAILS") {
                    setSiteSubstep("MODE");
                    setError(null);
                    window.setTimeout(() => headingRef.current?.focus(), 0);
                  } else if (
                    currentStage === "priorities" &&
                    prioritySubstep === "CLASSIFY"
                  ) {
                    setPrioritySubstep("SELECT");
                    setError(null);
                    window.setTimeout(() => headingRef.current?.focus(), 0);
                  } else {
                    moveTo(step - 1);
                  }
                }}
              >
                Quay lại
              </button>
            ) : (
              <Link className={styles.textButton} href="/bat-dau">
                Về kiểm tra ban đầu
              </Link>
            )}
          </div>
        </form>
        <p className={styles.saveNote} role="status">
          Đây là adapter demo trong phiên trình duyệt, chưa phải dữ liệu dự án đã
          lưu trên máy chủ. Project đích: {projectId}.
        </p>
      </section>
      )}
    </ProjectFlowShell>
  );
}
