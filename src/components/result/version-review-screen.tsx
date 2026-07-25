"use client";
import type { ApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import { viProjectCopy } from "@/i18n/locales/vi/project";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ConceptDiagram } from "./concept-diagram";
import { Flow3Shell } from "./flow3-shell";
import { useFlow3 } from "./flow3-provider";
import type { ProjectVersion, ReviewResponse } from "./result-flow-model";
import styles from "./flow3.module.css";
import { useSurfaceFocus } from "./use-surface-focus";
function reviewToken(reviewUrl: string): string {
  return new URL(reviewUrl).pathname.split("/").filter(Boolean).at(-1) ?? "";
}
export function VersionScreen({
  projectId,
  apiClient = browserApiClient,
}: {
  projectId: string;
  apiClient?: ApiClient;
}) {
  const copy = viProjectCopy.versions;
  const headingRef = useSurfaceFocus("versions");
  const [versions, setVersions] = useState<ProjectVersion[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null,
  );
  const [restoringVersionId, setRestoringVersionId] = useState<string | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadVersions = useCallback(
    async (cursor?: string, signal?: AbortSignal) => {
      const page = await apiClient.listProjectVersions(
        projectId,
        { limit: 20, ...(cursor ? { cursor } : {}) },
        { signal },
      );
      setVersions((current) =>
        cursor ? [...current, ...page.data] : page.data,
      );
      setNextCursor(page.pageInfo.nextCursor);
    },
    [apiClient, projectId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void apiClient
      .listProjectVersions(projectId, { limit: 20 }, {
        signal: controller.signal,
      })
      .then((page) => {
        setVersions(page.data);
        setNextCursor(page.pageInfo.nextCursor);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(copy.loadError);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [apiClient, copy.loadError, projectId]);

  async function restoreVersion(projectVersionId: string) {
    setRestoringVersionId(projectVersionId);
    setError("");
    setMessage("");
    try {
      if (!apiClient.getCsrfToken()) await apiClient.getSession();
      const latest = await apiClient.getProject(projectId);
      await apiClient.restoreProjectVersion(
        projectId,
        projectVersionId,
        { expectedVersion: latest.project.optimisticVersion },
        { idempotencyKey: `restore-${crypto.randomUUID()}` },
      );
      await loadVersions();
      setSelectedVersionId(null);
      setMessage(copy.restored);
    } catch {
      setError(copy.restoreError);
    } finally {
      setRestoringVersionId(null);
    }
  }

  if (loading) {
    return (
      <Flow3Shell projectId={projectId} currentStage={4}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1 ref={headingRef} tabIndex={-1}>
            {copy.title}
          </h1>
        </header>
        <p role="status">{copy.loading}</p>
      </Flow3Shell>
    );
  }

  return (
    <Flow3Shell projectId={projectId} currentStage={4}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h1 ref={headingRef} tabIndex={-1}>
          {copy.title}
        </h1>
        <p>{copy.description}</p>
      </header>
      {error ? <p role="alert">{error}</p> : null}
      {message ? (
        <p aria-label={copy.restoredStatusLabel} role="status">
          {message}
        </p>
      ) : null}
      {versions.length === 0 ? (
        <Link className={styles.primary} href={`/projects/${projectId}/changes`}>
          {copy.createFirstChange}
        </Link>
      ) : null}
      <div className={styles.versionGrid}>
        {versions.map((version) => {
          const current = version.isCurrent;
          const selected = selectedVersionId === version.id;
          return (
            <article
              aria-label={version.label}
              className={current ? styles.currentVersion : undefined}
              key={version.id}
            >
              <header>
                <h2>{version.label}</h2>
                <span>
                  {current ? copy.current : copy.previous}
                </span>
              </header>
              <ConceptDiagram diagram={version.result.diagram} />
              <h3>{copy.changed}</h3>
              <ul>
                {version.changed.length ? (
                  version.changed.map((item) => <li key={item}>{item}</li>)
                ) : (
                  <li>{copy.noChanges}</li>
                )}
              </ul>
              <h3>{copy.retained}</h3>
              <ul>
                {version.retained.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {!current ? (
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => setSelectedVersionId(version.id)}
                >
                  {copy.restore(version.versionNumber)}
                </button>
              ) : null}
              {selected ? (
                <div className={styles.restoreConfirm}>
                  <p>{copy.confirmation}</p>
                  <div>
                    <button
                      className={styles.secondaryButton}
                      disabled={restoringVersionId !== null}
                      type="button"
                      onClick={() => restoreVersion(version.id)}
                    >
                      {restoringVersionId === version.id
                        ? copy.restoring
                        : copy.confirmRestore}
                    </button>
                    <button
                      className={styles.secondary}
                      disabled={restoringVersionId !== null}
                      type="button"
                      onClick={() => setSelectedVersionId(null)}
                    >
                      {copy.cancel}
                    </button>
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
      {nextCursor ? (
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={() => loadVersions(nextCursor)}
        >
          {copy.loadMore}
        </button>
      ) : null}
    </Flow3Shell>
  );
}
export function OwnerReviewScreen({ projectId }: { projectId: string }) {
  const { state } = useFlow3();
  const headingRef = useSurfaceFocus("owner-review");
  const invitation = state.reviewInvitation;
  const invited = state.versions.find(
    (version) => version.id === invitation?.projectVersionId,
  );
  if (!invitation || !invited) return null;
  const token = reviewToken(invitation.reviewUrl);
  return (
    <Flow3Shell projectId={projectId} currentStage={5}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy014"]}
        </p>
        <h1 ref={headingRef} tabIndex={-1}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy015"]}
        </h1>
        <p>
          {viRuntimeCopy["components_result_versionReviewScreen.copy016"]}
          {invited.label}.
        </p>
      </header>
      <div className={styles.shareCard}>
        <div>
          <strong>Review {invited.label}</strong>
          <small>
            {viRuntimeCopy["components_result_versionReviewScreen.copy017"]}
          </small>
          <code>/review/{token}</code>
        </div>
        <Link
          className={styles.primary}
          href={`/review/${token}`}
          prefetch={false}
        >
          {viRuntimeCopy["components_result_versionReviewScreen.copy018"]}
        </Link>
      </div>
      {state.reviewResponse ? (
        <article className={styles.reviewSummary}>
          <p className={styles.eyebrow}>
            {viRuntimeCopy["components_result_versionReviewScreen.copy019"]}
          </p>
          <h2>{state.reviewResponse.decision}</h2>
          <p>
            {state.reviewResponse.note ||
              viRuntimeCopy["components_result_versionReviewScreen.copy020"]}
          </p>
          <small>
            {viRuntimeCopy["components_result_versionReviewScreen.copy021"]}
            {state.reviewResponse.projectVersionId}
          </small>
        </article>
      ) : (
        <p className={styles.notice}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy022"]}
        </p>
      )}
    </Flow3Shell>
  );
}
export function ReviewerScreen({
  token,
  invitedVersionId,
}: {
  token: string;
  invitedVersionId: string;
}) {
  const { state, dispatch, hydrated } = useFlow3();
  const [response, setResponse] = useState<ReviewResponse | "">("");
  const [note, setNote] = useState("");
  const current = state.versions.find(
    (version) => version.id === invitedVersionId,
  );
  const headingRef = useSurfaceFocus(
    state.reviewResponse ? "review-complete" : "review-form",
  );
  if (!hydrated)
    return (
      <main className={styles.reviewPage} aria-busy="true">
        <p>{viRuntimeCopy["components_result_versionReviewScreen.copy023"]}</p>
      </main>
    );
  if (
    !current ||
    !state.reviewInvitation ||
    reviewToken(state.reviewInvitation.reviewUrl) !== token ||
    state.reviewInvitation.projectVersionId !== invitedVersionId
  ) {
    return (
      <main className={styles.reviewPage}>
        <h1 ref={headingRef} tabIndex={-1}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy024"]}
        </h1>
        <p>{viRuntimeCopy["components_result_versionReviewScreen.copy025"]}</p>
      </main>
    );
  }
  if (state.reviewResponse) {
    return (
      <main className={styles.reviewPage}>
        <p className={styles.eyebrow}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy026"]}
          {token}
        </p>
        <h1 ref={headingRef} tabIndex={-1}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy027"]}
        </h1>
        <p>
          {viRuntimeCopy["components_result_versionReviewScreen.copy028"]}
          {state.reviewResponse.decision}
          {viRuntimeCopy["components_result_versionReviewScreen.copy029"]}
          {current.versionNumber}.
        </p>
        <ConceptBoundary />
      </main>
    );
  }
  return (
    <main className={styles.reviewPage}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy030"]}
        </p>
        <h1 ref={headingRef} tabIndex={-1}>
          {current.label}
        </h1>
        <p>{viRuntimeCopy["components_result_versionReviewScreen.copy031"]}</p>
      </header>
      <ConceptDiagram diagram={current.result.diagram} />
      <fieldset className={styles.choiceGroup}>
        <legend>
          {viRuntimeCopy["components_result_versionReviewScreen.copy032"]}
        </legend>
        {(
          [
            [
              "AGREE",
              viRuntimeCopy["components_result_versionReviewScreen.copy033"],
            ],
            [
              "CONCERN",
              viRuntimeCopy["components_result_versionReviewScreen.copy034"],
            ],
            [
              "QUESTION",
              viRuntimeCopy["components_result_versionReviewScreen.copy035"],
            ],
          ] as const
        ).map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="response"
              checked={response === value}
              onChange={() => setResponse(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className={styles.textField}>
        <label htmlFor="review-note">
          {viRuntimeCopy["components_result_versionReviewScreen.copy036"]}
        </label>
        <textarea
          id="review-note"
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
      <div className={styles.actions}>
        <button
          className={styles.primary}
          disabled={!response}
          type="button"
          onClick={() =>
            response && dispatch({ type: "SUBMIT_REVIEW", response, note })
          }
        >
          {viRuntimeCopy["components_result_versionReviewScreen.copy037"]}
        </button>
      </div>
      <ConceptBoundary />
    </main>
  );
}
