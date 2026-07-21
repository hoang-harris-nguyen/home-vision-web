"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { components } from "@/api/generated/schema";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import { stageNames } from "@/i18n/locales/vi/home-dna";
import {
  HomeDnaConfirmedView,
  HomeDnaFollowupView,
  HomeDnaHandoff,
} from "./home-dna-completion";
import { HomeDnaStageFields } from "./home-dna-stage-fields";
import { HomeDnaPriorityStage } from "./home-dna-priority-stage";
import { HomeDnaSiteStage, type SiteSubstep } from "./home-dna-site-stage";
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
  {
    eyebrow: string;
    title: string;
    intro: string;
  }
> = {
  family: {
    eyebrow: viRuntimeCopy["components_onboarding_homeDnaFlow.copy001"],
    title: viRuntimeCopy["components_onboarding_homeDnaFlow.copy002"],
    intro: viRuntimeCopy["components_onboarding_homeDnaFlow.copy003"],
  },
  lifestyle: {
    eyebrow: viRuntimeCopy["components_onboarding_homeDnaFlow.copy004"],
    title: viRuntimeCopy["components_onboarding_homeDnaFlow.copy005"],
    intro: viRuntimeCopy["components_onboarding_homeDnaFlow.copy006"],
  },
  priorities: {
    eyebrow: viRuntimeCopy["components_onboarding_homeDnaFlow.copy007"],
    title: viRuntimeCopy["components_onboarding_homeDnaFlow.copy008"],
    intro: viRuntimeCopy["components_onboarding_homeDnaFlow.copy009"],
  },
  site: {
    eyebrow: viRuntimeCopy["components_onboarding_homeDnaFlow.copy010"],
    title: viRuntimeCopy["components_onboarding_homeDnaFlow.copy011"],
    intro: viRuntimeCopy["components_onboarding_homeDnaFlow.copy012"],
  },
  review: {
    eyebrow: viRuntimeCopy["components_onboarding_homeDnaFlow.copy013"],
    title: viRuntimeCopy["components_onboarding_homeDnaFlow.copy014"],
    intro: viRuntimeCopy["components_onboarding_homeDnaFlow.copy015"],
  },
};
type HomeDnaFlowProps = {
  projectId: string;
  projectName: string;
};
type FlowView = components["schemas"]["HomeDnaResumePositionDto"]["view"];
export function HomeDnaFlow({
  projectId,
  projectName,
}: HomeDnaFlowProps) {
  return (
    <HomeDnaFlowSession
      key={projectId}
      projectId={projectId}
      projectName={projectName}
    />
  );
}
function HomeDnaFlowSession({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName: string;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<HomeDnaAnswers>({});
  const [error, setError] = useState<Extract<
    HomeDnaValidation,
    {
      valid: false;
    }
  > | null>(null);
  const [hydratedProjectId, setHydratedProjectId] = useState<string | null>(
    null,
  );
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
          eyebrow: viRuntimeCopy["components_onboarding_homeDnaFlow.copy016"],
          title:
            answers.siteMode === "known"
              ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy017"]
              : viRuntimeCopy["components_onboarding_homeDnaFlow.copy018"],
          intro: viRuntimeCopy["components_onboarding_homeDnaFlow.copy019"],
        }
      : currentStage === "priorities" && prioritySubstep === "CLASSIFY"
        ? {
            eyebrow: viRuntimeCopy["components_onboarding_homeDnaFlow.copy020"],
            title: viRuntimeCopy["components_onboarding_homeDnaFlow.copy021"],
            intro: viRuntimeCopy["components_onboarding_homeDnaFlow.copy022"],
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
  }, [
    answers,
    followupIndex,
    hydratedProjectId,
    prioritySubstep,
    projectId,
    siteSubstep,
    step,
    view,
  ]);
  useEffect(() => {
    if (view !== "STAGE") headingRef.current?.focus();
  }, [followupIndex, view]);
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
          message: viRuntimeCopy["components_onboarding_homeDnaFlow.copy023"],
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
    detail:
      index < step
        ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy024"]
        : index === step
          ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy025"]
          : undefined,
  }));
  const reflection = (
    <div className={styles.reflectionPanelContent}>
      <p className={styles.reflectionKicker}>
        {viRuntimeCopy["components_onboarding_homeDnaFlow.copy026"]}
      </p>
      <dl className={styles.reflectionMetrics}>
        <div>
          <dt>{viRuntimeCopy["components_onboarding_homeDnaFlow.copy027"]}</dt>
          <dd>
            {answers.householdSize
              ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy028"]
              : viRuntimeCopy["components_onboarding_homeDnaFlow.copy029"]}
          </dd>
        </div>
        <div>
          <dt>{viRuntimeCopy["components_onboarding_homeDnaFlow.copy030"]}</dt>
          <dd>
            {answers.routines?.length ?? 0}
            {viRuntimeCopy["components_onboarding_homeDnaFlow.copy031"]}
          </dd>
        </div>
        <div>
          <dt>Top priorities</dt>
          <dd>{answers.topPriorities?.length ?? 0}/3</dd>
        </div>
        <div>
          <dt>{viRuntimeCopy["components_onboarding_homeDnaFlow.copy032"]}</dt>
          <dd>
            {answers.siteMode === "known"
              ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy033"]
              : answers.siteMode === "unknown"
                ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy034"]
                : viRuntimeCopy["components_onboarding_homeDnaFlow.copy035"]}
          </dd>
        </div>
      </dl>
      <div className={styles.reflectionInsight}>
        <strong>
          {viRuntimeCopy["components_onboarding_homeDnaFlow.copy036"]}
        </strong>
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
  }
  return (
    <ProjectFlowShell
      homeHref="/"
      homeLabel={viRuntimeCopy["components_onboarding_homeDnaFlow.copy037"]}
      stages={shellStages}
      stageLabel={viRuntimeCopy["components_onboarding_homeDnaFlow.copy038"]}
      reflection={reflection}
      reflectionLabel={
        viRuntimeCopy["components_onboarding_homeDnaFlow.copy039"]
      }
      boundary={<ConceptBoundary />}
      projectName={projectName}
      saveStatus={viRuntimeCopy["components_onboarding_homeDnaFlow.copy041"]}
      projectHref={`/projects/${encodeURIComponent(projectId)}`}
      projectBackLabel="Tổng quan dự án"
      continueLater={<Link href="/console">Tiếp tục sau</Link>}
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
                  ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy042"]
                  : currentStage === "site" && siteSubstep === "MODE"
                    ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy043"]
                    : currentStage === "site"
                      ? viRuntimeCopy[
                          "components_onboarding_homeDnaFlow.copy044"
                        ]
                      : currentStage === "review"
                        ? viRuntimeCopy[
                            "components_onboarding_homeDnaFlow.copy045"
                          ]
                        : viRuntimeCopy[
                            "components_onboarding_homeDnaFlow.copy046"
                          ]}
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
                  {viRuntimeCopy["components_onboarding_homeDnaFlow.copy047"]}
                </button>
              ) : (
                <Link className={styles.textButton} href="/get-started">
                  {viRuntimeCopy["components_onboarding_homeDnaFlow.copy048"]}
                </Link>
              )}
            </div>
          </form>
          <p className={styles.saveNote} role="status">
            {viRuntimeCopy["components_onboarding_homeDnaFlow.copy049"]}
            {projectId}.
          </p>
        </section>
      )}
    </ProjectFlowShell>
  );
}
