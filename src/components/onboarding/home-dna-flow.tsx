"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import {
  type FormEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import type { components } from "@/api/generated/schema";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import {
  homeDnaConfirmationCopy,
  homeDnaSaveCopy,
  stageNames,
} from "@/i18n/locales/vi/home-dna";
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
  validateHomeDnaStage,
  type HomeDnaAnswers,
  type ConfirmedHomeDnaSnapshot,
  type HomeDnaEditSection,
  type HomeDnaStage,
  type HomeDnaValidation,
  type PrioritySubstep,
} from "./home-dna-model";
import { HomeDnaSummaryView } from "./home-dna-summary";
import styles from "./home-dna.module.css";
const stages: HomeDnaStage[] = [
  "family",
  "lifestyle",
  "priorities",
  "site",
  "review",
];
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
  initialIntake?: components["schemas"]["HomeDnaDraftStateDto"];
  initialConfirmedUnderstanding?: ConfirmedHomeDnaSnapshot | null;
  client?: Pick<
    ReturnType<typeof createApiClient>,
    "saveProjectHomeDnaDraft" | "confirmProjectUnderstanding"
  >;
};
type FlowView = components["schemas"]["HomeDnaResumePositionDto"]["view"];
export function HomeDnaFlow({
  projectId,
  projectName,
  initialIntake,
  initialConfirmedUnderstanding,
  client,
}: HomeDnaFlowProps) {
  return (
    <HomeDnaFlowSession
      key={projectId}
      projectId={projectId}
      projectName={projectName}
      initialIntake={initialIntake}
      initialConfirmedUnderstanding={initialConfirmedUnderstanding}
      client={client}
    />
  );
}
function HomeDnaFlowSession({
  projectId,
  projectName,
  initialIntake,
  initialConfirmedUnderstanding,
  client,
}: {
  projectId: string;
  projectName: string;
  initialIntake?: components["schemas"]["HomeDnaDraftStateDto"];
  initialConfirmedUnderstanding?: ConfirmedHomeDnaSnapshot | null;
  client?: Pick<
    ReturnType<typeof createApiClient>,
    "saveProjectHomeDnaDraft" | "confirmProjectUnderstanding"
  >;
}) {
  const initialResume = initialIntake?.resumePosition;
  const [step, setStep] = useState(() =>
    Math.max(0, stages.indexOf(initialResume?.stage ?? "family")),
  );
  const [answers, setAnswers] = useState<HomeDnaAnswers>(
    () => initialIntake?.draft ?? {},
  );
  const [error, setError] = useState<Extract<
    HomeDnaValidation,
    {
      valid: false;
    }
  > | null>(null);
  const [prioritySubstep, setPrioritySubstep] =
    useState<PrioritySubstep>(initialResume?.prioritySubstep ?? "SELECT");
  const [siteSubstep, setSiteSubstep] = useState<SiteSubstep>(
    initialResume?.siteSubstep ?? "MODE",
  );
  const [view, setView] = useState<FlowView>(
    initialConfirmedUnderstanding ? "CONFIRMED" : (initialResume?.view ?? "STAGE"),
  );
  const [followupIndex, setFollowupIndex] = useState(
    initialResume?.followupIndex ?? 0,
  );
  const [optimisticVersion, setOptimisticVersion] = useState(
    initialIntake?.optimisticVersion ?? 0,
  );
  const [saveState, setSaveState] = useState<
    "SAVED" | "SAVING" | "ERROR" | "CONFLICT"
  >("SAVED");
  const saveInFlightRef = useRef(false);
  const [confirmedSnapshot, setConfirmedSnapshot] =
    useState<ConfirmedHomeDnaSnapshot | null>(
      initialConfirmedUnderstanding ?? null,
    );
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
  async function persistCheckpoint(
    resumePosition: components["schemas"]["HomeDnaResumePositionDto"],
  ): Promise<boolean> {
    if (!client) return true;
    if (saveInFlightRef.current) return false;
    saveInFlightRef.current = true;
    setSaveState("SAVING");
    try {
      const saved = await client.saveProjectHomeDnaDraft(projectId, {
        expectedVersion: optimisticVersion,
        draft: answers,
        resumePosition,
      });
      setAnswers(saved.draft);
      setOptimisticVersion(saved.optimisticVersion);
      setSaveState("SAVED");
      return true;
    } catch (value) {
      setSaveState(
        value instanceof ApiRequestError &&
          value.code === "PROJECT_VERSION_CONFLICT"
          ? "CONFLICT"
          : "ERROR",
      );
      return false;
    } finally {
      saveInFlightRef.current = false;
    }
  }
  async function handleNext(event: FormEvent<HTMLFormElement>) {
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
      if (
        client &&
        !(await persistCheckpoint({
          stage: "site",
          prioritySubstep,
          siteSubstep: "DETAILS",
          view: "STAGE",
          followupIndex: 0,
        }))
      )
        return;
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
      if (
        client &&
        !(await persistCheckpoint({
          stage: "priorities",
          prioritySubstep: "CLASSIFY",
          siteSubstep,
          view: "STAGE",
          followupIndex: 0,
        }))
      )
        return;
      setPrioritySubstep("CLASSIFY");
      setError(null);
      window.setTimeout(() => headingRef.current?.focus(), 0);
      return;
    }
    if (currentStage === "review") {
      if (!client || saveInFlightRef.current) return;
      saveInFlightRef.current = true;
      setSaveState("SAVING");
      try {
        const snapshot = legacySnapshot(
          await client.confirmProjectUnderstanding(projectId, {
            expectedVersion: optimisticVersion,
          }),
        );
        setConfirmedSnapshot(snapshot);
        setOptimisticVersion(snapshot.optimisticVersion);
        setFollowupIndex(0);
        setView(followups.length ? "FOLLOWUP" : "CONFIRMED");
        setSaveState("SAVED");
      } catch (value) {
        setSaveState(
          value instanceof ApiRequestError &&
            value.code === "PROJECT_VERSION_CONFLICT"
            ? "CONFLICT"
            : "ERROR",
        );
      } finally {
        saveInFlightRef.current = false;
      }
      return;
    }
    const nextStep = Math.min(step + 1, stages.length - 1);
    if (
      client &&
      !(await persistCheckpoint({
        stage: stages[nextStep],
        prioritySubstep:
          stages[nextStep] === "priorities" ? "SELECT" : prioritySubstep,
        siteSubstep: stages[nextStep] === "site" ? "MODE" : siteSubstep,
        view: "STAGE",
        followupIndex: 0,
      }))
    )
      return;
    moveTo(nextStep);
  }
  async function handleContinueLater(event: MouseEvent<HTMLAnchorElement>) {
    if (!client) return;
    event.preventDefault();
    const validation = validateHomeDnaStage(
      currentStage,
      answers,
      currentStage === "priorities" ? prioritySubstep : undefined,
    );
    if (!validation.valid) {
      setError(validation);
      return;
    }
    const saved = await persistCheckpoint({
      stage: currentStage,
      prioritySubstep,
      siteSubstep,
      view,
      followupIndex,
    });
    if (saved) window.location.assign("/console");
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
      saveStatus={
        saveState === "SAVING"
          ? homeDnaSaveCopy.saving
          : saveState === "ERROR"
            ? homeDnaSaveCopy.error
            : saveState === "CONFLICT"
              ? homeDnaSaveCopy.conflict
              : homeDnaSaveCopy.saved
      }
      projectHref={`/projects/${encodeURIComponent(projectId)}`}
      projectBackLabel={homeDnaSaveCopy.projectOverview}
      continueLater={
        <Link href="/console" onClick={handleContinueLater}>
          {homeDnaSaveCopy.continueLater}
        </Link>
      }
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
              <button
                className={styles.primaryAction}
                type="submit"
                disabled={saveState === "SAVING"}
              >
                {currentStage === "priorities" && prioritySubstep === "SELECT"
                  ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy042"]
                  : currentStage === "site" && siteSubstep === "MODE"
                    ? viRuntimeCopy["components_onboarding_homeDnaFlow.copy043"]
                    : currentStage === "site"
                      ? viRuntimeCopy[
                          "components_onboarding_homeDnaFlow.copy044"
                        ]
                      : currentStage === "review"
                        ? homeDnaConfirmationCopy.confirmUnderstanding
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
            {homeDnaSaveCopy.notePrefix}
            {projectId}
            {homeDnaSaveCopy.noteSuffix}
            {saveState === "CONFLICT" ? (
              <button type="button" onClick={() => window.location.reload()}>
                {homeDnaSaveCopy.reload}
              </button>
            ) : null}
          </p>
        </section>
      )}
    </ProjectFlowShell>
  );
}

function legacySnapshot(
  snapshot: components["schemas"]["ConfirmedUnderstandingDto"],
): ConfirmedHomeDnaSnapshot {
  if (
    snapshot.schemaVersion !== 1 ||
    ("kind" in snapshot.answers &&
      snapshot.answers.kind === "ADAPTIVE_DISCOVERY")
  ) {
    throw new Error("Legacy Home DNA confirmation returned an invalid schema.");
  }
  return snapshot as ConfirmedHomeDnaSnapshot;
}
