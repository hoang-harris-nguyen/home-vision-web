"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import {
  projectProgressIndex,
  projectResumePath,
  projectStageLabel,
  type ProjectStage,
} from "@/components/project-flow/project-navigation";
import { homeDnaConfirmationCopy } from "@/i18n/locales/vi/home-dna";
import { viProjectCopy } from "@/i18n/locales/vi/project";
import styles from "./project-overview.module.css";
import { homeDiscoveryCopy } from "@/i18n/locales/vi/home-discovery";

type ProjectClient = Pick<ReturnType<typeof createApiClient>, "getProject">;
type ProjectReadModel = Awaited<ReturnType<ProjectClient["getProject"]>>;
type IntakeCompletionStatus =
  ProjectReadModel["intake"]["completion"][keyof ProjectReadModel["intake"]["completion"]];
type LoadState =
  | { status: "loading" }
  | { status: "ready"; project: ProjectReadModel }
  | { status: "authentication" | "not-found" | "invalid" | "error" };

const copy = viProjectCopy.overview;
const journeySteps = copy.journeySteps;
const homeDnaSteps = copy.homeDnaSteps satisfies ReadonlyArray<{
  id: keyof ProjectReadModel["intake"]["completion"];
  label: string;
}>;
const homeTypeLabels = copy.homeTypeLabels satisfies Record<
  ProjectReadModel["project"]["homeType"],
  string
>;

export function ProjectOverview({
  projectId,
  client = browserApiClient,
}: {
  projectId: string;
  client?: ProjectClient;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void client
      .getProject(projectId, { signal: controller.signal })
      .then((project) => {
        if (active) setState({ status: "ready", project });
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        if (error instanceof ApiRequestError) {
          if (error.status === 401) setState({ status: "authentication" });
          else if (error.status === 404) setState({ status: "not-found" });
          else if (error.status === 400) setState({ status: "invalid" });
          else setState({ status: "error" });
          return;
        }
        setState({ status: "error" });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt, client, projectId]);

  if (state.status === "loading") {
    return <OverviewLoading />;
  }
  if (state.status !== "ready") {
    return (
      <OverviewError
        status={state.status}
        onRetry={() => {
          setState({ status: "loading" });
          setAttempt((current) => current + 1);
        }}
      />
    );
  }

  const { project } = state;
  const identity = project.project;
  const currentStep = projectProgressIndex(identity.stage);
  const intakeStatuses = homeDnaSteps.map(
    (step) => project.intake.completion[step.id],
  );
  const completedIntake = intakeStatuses.filter(
    (completion) => completion === "COMPLETE",
  ).length;
  const inProgressIntake = intakeStatuses.filter(
    (completion) => completion === "IN_PROGRESS",
  ).length;
  const discovery = project.intake.discovery;
  const discoveryQuestions = discovery.questions.filter(
    ({ layer }) => layer === discovery.currentLayer,
  );
  const discoveryAnswers = new Set(
    discovery.answers.map(({ questionId }) => questionId),
  );
  const discoveryCompleted = discoveryQuestions.filter(({ id }) =>
    discoveryAnswers.has(id),
  ).length;
  const usesDiscovery = identity.stage === "HOME_DNA_DRAFT";

  return (
    <main className={styles.page}>
      <nav className={styles.topNav} aria-label={copy.navigationLabel}>
        <Link href="/console">{copy.backToConsole}</Link>
        <span>
          {usesDiscovery
            ? homeDiscoveryCopy.overviewStage
            : projectStageLabel(identity.stage)}
        </span>
      </nav>

      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1>{identity.name}</h1>
          <p>
            {homeTypeLabels[identity.homeType]} · {copy.updated(formatDate(identity.updatedAt))}
          </p>
        </div>
        <Link
          className={styles.primaryAction}
          href={projectResumePath(identity.id, identity.stage)}
        >
          {usesDiscovery
            ? discovery.status === "COMPLETED"
              ? homeDiscoveryCopy.overviewViewProfile
              : homeDiscoveryCopy.overviewContinue
            : nextActionLabel(identity.stage)}
        </Link>
      </header>

      <section className={styles.journey} aria-labelledby="journey-title">
        <div className={styles.sectionHeading}>
          <p>01</p>
          <h2 id="journey-title">{copy.journeyTitle}</h2>
        </div>
        <ol>
          {journeySteps.map((step, index) => {
            const status = stepStatus(identity.stage, index, currentStep);
            return (
              <li key={step} data-status={status} aria-current={status === "current" ? "step" : undefined}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>
                  {usesDiscovery && index === 0
                    ? homeDiscoveryCopy.overviewJourneyStep
                    : step}
                </strong>
                <small>{statusLabel(status)}</small>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={styles.snapshot} aria-labelledby="snapshot-title">
        <div className={styles.sectionHeading}>
          <p>02</p>
          <h2 id="snapshot-title">{copy.snapshotTitle}</h2>
        </div>
        <dl>
          <div>
            <dt>
              {usesDiscovery ? homeDiscoveryCopy.overviewLabel : copy.homeDnaLabel}
            </dt>
            <dd>
              {usesDiscovery
                ? discovery.status === "COMPLETED"
                  ? homeDiscoveryCopy.overviewComplete
                  : homeDiscoveryCopy.overviewLayerProgress(
                      discovery.currentLayer,
                      discoveryCompleted,
                      discoveryQuestions.length,
                    )
                : homeDnaProgressLabel(completedIntake, inProgressIntake)}
            </dd>
          </div>
          <div><dt>{copy.versionLabel}</dt><dd>{identity.currentProjectVersionId ? copy.currentVersion : copy.noVersion}</dd></div>
          <div><dt>{copy.familyLabel}</dt><dd>{project.privateReview ? copy.reviewOpen : copy.reviewClosed}</dd></div>
          <div><dt>{copy.analysisLabel}</dt><dd>{analysisSummary(project)}</dd></div>
          <div><dt>{copy.resultLabel}</dt><dd>{project.result?.conceptSummary ?? copy.resultNotReady}</dd></div>
        </dl>
        <ol
          className={styles.intakeSteps}
          aria-label={
            usesDiscovery
              ? homeDiscoveryCopy.overviewProgressLabel
              : copy.homeDnaProgressLabel
          }
        >
          {(usesDiscovery
            ? [
                { id: 1, label: homeDiscoveryCopy.foundation },
                { id: 2, label: homeDiscoveryCopy.deepen },
                { id: 3, label: homeDiscoveryCopy.validate },
              ]
            : homeDnaSteps
          ).map((step, index) => {
            const status = usesDiscovery
              ? discovery.status === "COMPLETED" ||
                Number(step.id) < discovery.currentLayer
                ? "complete"
                : Number(step.id) === discovery.currentLayer
                  ? "in-progress"
                  : "not-started"
              : intakeStepStatus(
                  project.intake.completion[
                    step.id as keyof typeof project.intake.completion
                  ],
                );
            return (
              <li
                key={step.id}
                data-status={status}
                aria-current={status === "in-progress" ? "step" : undefined}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{step.label}</strong>
                <small>
                  {status === "complete"
                    ? homeDiscoveryCopy.complete
                    : status === "in-progress"
                      ? homeDiscoveryCopy.inProgress
                      : homeDiscoveryCopy.notStarted}
                </small>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}

function analysisSummary(project: ProjectReadModel): string {
  const status = project.activeJob?.status;
  if (status === "SUCCEEDED" || project.result) return copy.analysisComplete;
  if (status === "FAILED" || status === "CANCELLED") return copy.analysisFailed;
  if (status === "PENDING") return copy.analysisQueued;
  if (status && ["LEASED", "RUNNING", "RETRY_SCHEDULED"].includes(status)) {
    return copy.analysisRunning;
  }
  return copy.analysisNotStarted;
}

function homeDnaProgressLabel(completed: number, inProgress: number): string {
  const completedLabel = copy.completedProgress(completed, homeDnaSteps.length);
  return inProgress > 0 ? `${completedLabel} · ${copy.inProgressSuffix(inProgress)}` : completedLabel;
}

function intakeStepStatus(
  completion: IntakeCompletionStatus,
) {
  if (completion === "COMPLETE") return "complete" as const;
  if (completion === "IN_PROGRESS") return "in-progress" as const;
  return "not-started" as const;
}

function stepStatus(stage: ProjectStage, index: number, current: number) {
  if (stage === "COMPLETED") return "complete" as const;
  if (index < current) return "complete" as const;
  if (index === current) return "current" as const;
  return "upcoming" as const;
}

function statusLabel(status: "complete" | "current" | "upcoming") {
  if (status === "complete") return copy.complete;
  if (status === "current") return copy.inProgress;
  return copy.upcoming;
}

function nextActionLabel(stage: ProjectStage): string {
  if (stage === "READINESS" || stage === "HOME_DNA_DRAFT") return copy.continueHomeDna;
  if (stage === "UNDERSTANDING_REVIEW") {
    return homeDnaConfirmationCopy.reopenConfirmed;
  }
  if (stage === "ANALYSIS_PENDING" || stage === "ANALYSIS_RUNNING") return copy.analysisProgress;
  if (stage === "LIGHT_RESULT_READY" || stage === "COMPLETED") return copy.viewResult;
  if (stage === "CHANGE_DRAFT" || stage === "CHANGE_PREVIEW") return copy.continueChange;
  if (stage === "VERSION_GENERATING" || stage === "VERSION_READY") return copy.viewVersion;
  return copy.openCurrentStep;
}

function OverviewLoading() {
  return <main className={styles.loading} aria-busy="true" aria-label={copy.loadingLabel}><span /><span /><span /></main>;
}

function OverviewError({ status, onRetry }: { status: Exclude<LoadState["status"], "loading" | "ready">; onRetry: () => void }) {
  const content = copy.errors[status];
  return (
    <main className={styles.errorState}>
      <p className={styles.eyebrow}>{copy.eyebrow}</p>
      <h1>{content.title}</h1><p>{content.body}</p>
      <div>{status === "authentication" ? <Link href="/login">{copy.signIn}</Link> : status === "error" ? <button type="button" onClick={onRetry}>{copy.retry}</button> : null}<Link href="/console">{copy.consoleLink}</Link></div>
    </main>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}
