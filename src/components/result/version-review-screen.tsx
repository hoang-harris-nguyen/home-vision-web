"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import { useState } from "react";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ConceptDiagram } from "./concept-diagram";
import { Flow3Shell } from "./flow3-shell";
import { useFlow3 } from "./flow3-provider";
import type { ReviewResponse } from "./result-flow-model";
import {
  createOpaqueReviewToken,
  saveReviewSessionArtifact,
} from "./review-session-artifact";
import styles from "./flow3.module.css";
import { useSurfaceFocus } from "./use-surface-focus";
function reviewToken(reviewUrl: string): string {
  return new URL(reviewUrl).pathname.split("/").filter(Boolean).at(-1) ?? "";
}
export function VersionScreen({ projectId }: { projectId: string }) {
  const { state, dispatch } = useFlow3();
  const headingRef = useSurfaceFocus("versions");
  function createReviewInvitation() {
    const token = createOpaqueReviewToken();
    saveReviewSessionArtifact({
      schemaVersion: 1,
      token,
      projectId,
      projectVersionId: state.currentProjectVersionId,
    });
    dispatch({ type: "CREATE_REVIEW_INVITATION", token });
  }
  if (state.versions.length < 2) {
    return (
      <Flow3Shell projectId={projectId} currentStage={4}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            {viRuntimeCopy["components_result_versionReviewScreen.copy001"]}
          </p>
          <h1 ref={headingRef} tabIndex={-1}>
            {viRuntimeCopy["components_result_versionReviewScreen.copy002"]}
          </h1>
        </header>
        <Link
          className={styles.primary}
          href={`/projects/${projectId}/changes`}
        >
          {viRuntimeCopy["components_result_versionReviewScreen.copy003"]}
        </Link>
      </Flow3Shell>
    );
  }
  return (
    <Flow3Shell projectId={projectId} currentStage={4}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Immutable versions</p>
        <h1 ref={headingRef} tabIndex={-1}>
          {viRuntimeCopy["components_result_versionReviewScreen.copy004"]}
        </h1>
        <p>{viRuntimeCopy["components_result_versionReviewScreen.copy005"]}</p>
      </header>
      <div className={styles.versionGrid}>
        {state.versions.map((version) => {
          const current = version.id === state.currentProjectVersionId;
          return (
            <article
              aria-label={version.label}
              className={current ? styles.currentVersion : undefined}
              key={version.id}
            >
              <header>
                <h2>{version.label}</h2>
                <span>
                  {current
                    ? "Current"
                    : viRuntimeCopy[
                        "components_result_versionReviewScreen.copy006"
                      ]}
                </span>
              </header>
              <ConceptDiagram diagram={version.result.diagram} />
              <h3>
                {viRuntimeCopy["components_result_versionReviewScreen.copy007"]}
              </h3>
              <ul>
                {version.changed.length ? (
                  version.changed.map((item) => <li key={item}>{item}</li>)
                ) : (
                  <li>
                    {
                      viRuntimeCopy[
                        "components_result_versionReviewScreen.copy008"
                      ]
                    }
                  </li>
                )}
              </ul>
              <h3>
                {viRuntimeCopy["components_result_versionReviewScreen.copy009"]}
              </h3>
              <ul>
                {version.retained.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {!current ? (
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() =>
                    dispatch({ type: "SELECT_VERSION", versionId: version.id })
                  }
                >
                  {version.versionNumber === 1
                    ? viRuntimeCopy[
                        "components_result_versionReviewScreen.copy010"
                      ]
                    : viRuntimeCopy[
                        "components_result_versionReviewScreen.copy011"
                      ]}
                </button>
              ) : null}
            </article>
          );
        })}
      </div>
      <p className={styles.notice}>
        <strong>Constraint retention:</strong>
        {viRuntimeCopy["components_result_versionReviewScreen.copy012"]}
      </p>
      <div className={styles.actions}>
        <button
          className={styles.primary}
          type="button"
          onClick={createReviewInvitation}
        >
          {viRuntimeCopy["components_result_versionReviewScreen.copy013"]}
        </button>
      </div>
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
