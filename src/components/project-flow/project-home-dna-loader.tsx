"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { HomeDnaFlow } from "@/components/onboarding/home-dna-flow";
import { HomeDiscoveryFlow } from "@/components/onboarding/home-discovery-flow";
import type { ConfirmedHomeDnaSnapshot } from "@/components/onboarding/home-dna-model";
import { viProjectCopy } from "@/i18n/locales/vi/project";
import styles from "./project-home-dna-loader.module.css";

type ProjectClient = Pick<
  ReturnType<typeof createApiClient>,
  | "getSession"
  | "getProject"
  | "saveProjectHomeDnaDraft"
  | "saveProjectHomeDiscoveryAnswer"
  | "advanceProjectHomeDiscovery"
  | "confirmProjectDiscovery"
  | "confirmProjectUnderstanding"
>;
type ProjectReadModel = Awaited<ReturnType<ProjectClient["getProject"]>>;
type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; project: ProjectReadModel }
  | { kind: "authentication" }
  | { kind: "not-found" }
  | { kind: "invalid" }
  | { kind: "error" };

export function ProjectHomeDnaLoader({
  projectId,
  client = browserApiClient,
}: {
  projectId: string;
  client?: ProjectClient;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    const abortController = new AbortController();
    let isActive = true;
    client
      .getSession({ signal: abortController.signal })
      .then(() =>
        client.getProject(projectId, { signal: abortController.signal }),
      )
      .then((project) => {
        if (!isActive) return;
        setState(
          project.project.stage === "HOME_DNA_DRAFT" ||
            project.project.stage === "UNDERSTANDING_REVIEW"
            ? { kind: "ready", project }
            : { kind: "error" },
        );
      })
      .catch((value: unknown) => {
        if (!isActive) return;
        if (value instanceof ApiRequestError) {
          if (value.status === 401) setState({ kind: "authentication" });
          else if (value.status === 404) setState({ kind: "not-found" });
          else if (value.status === 400) setState({ kind: "invalid" });
          else setState({ kind: "error" });
          return;
        }
        setState({ kind: "error" });
      });
    return () => {
      isActive = false;
      abortController.abort();
    };
  }, [attempt, client, projectId]);

  if (state.kind === "ready") {
    if (state.project.project.stage === "HOME_DNA_DRAFT") {
      return (
        <HomeDiscoveryFlow
          projectId={state.project.project.id}
          projectName={state.project.project.name}
          initialIntake={state.project.intake}
          client={client}
        />
      );
    }
    if (state.project.confirmedUnderstanding?.schemaVersion === 2) {
      return (
        <main className={styles.stateShell}>
          <h1>{viProjectCopy.homeDnaComplete.title}</h1>
          <Link href={`/projects/${projectId}/analysis`}>
            {viProjectCopy.homeDnaComplete.continueAnalysis}
          </Link>
        </main>
      );
    }
    return (
      <HomeDnaFlow
        projectId={state.project.project.id}
        projectName={state.project.project.name}
        initialIntake={state.project.intake}
        initialConfirmedUnderstanding={
          state.project.confirmedUnderstanding as ConfirmedHomeDnaSnapshot | null
        }
        client={client}
      />
    );
  }

  if (state.kind === "loading") {
    return (
      <main className={styles.stateShell}>
        <p aria-live="polite" role="status">
          {viProjectCopy.loading}
        </p>
      </main>
    );
  }

  const content =
    state.kind === "authentication"
      ? {
          title: viProjectCopy.authenticationTitle,
          body: viProjectCopy.authenticationBody,
        }
      : state.kind === "not-found"
        ? {
            title: viProjectCopy.notFoundTitle,
            body: viProjectCopy.notFoundBody,
          }
        : state.kind === "invalid"
          ? {
              title: viProjectCopy.invalidTitle,
              body: viProjectCopy.invalidBody,
            }
          : { title: viProjectCopy.errorTitle, body: viProjectCopy.errorBody };

  return (
    <main className={styles.stateShell}>
      <section aria-labelledby="project-load-title" className={styles.statePanel}>
        <h1 id="project-load-title">{content.title}</h1>
        <p>{content.body}</p>
        <div className={styles.actions}>
          {state.kind === "authentication" ? (
            <Link className={styles.primaryAction} href="/login">
              {viProjectCopy.signIn}
            </Link>
          ) : state.kind === "error" ? (
            <button
              className={styles.primaryAction}
              type="button"
              onClick={() => {
                setState({ kind: "loading" });
                setAttempt((current) => current + 1);
              }}
            >
              {viProjectCopy.retry}
            </button>
          ) : null}
          <Link href="/get-started">{viProjectCopy.backToReadiness}</Link>
        </div>
      </section>
    </main>
  );
}
