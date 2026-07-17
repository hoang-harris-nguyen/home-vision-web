"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import { useEffect, useState } from "react";
import { Flow3Provider } from "./flow3-provider";
import {
  parseReviewSessionArtifact,
  reviewArtifactKey,
  type ReviewSessionArtifact,
} from "./review-session-artifact";
import { ReviewerScreen } from "./version-review-screen";
import styles from "./flow3.module.css";
export function PublicReviewRoute({ token }: { token: string }) {
  const [artifact, setArtifact] = useState<
    ReviewSessionArtifact | null | undefined
  >();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setArtifact(
        parseReviewSessionArtifact(
          sessionStorage.getItem(reviewArtifactKey(token)),
          token,
        ),
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [token]);
  if (artifact === undefined) {
    return (
      <main className={styles.reviewPage} aria-busy="true">
        <p>{viRuntimeCopy["components_result_publicReviewRoute.copy001"]}</p>
      </main>
    );
  }
  if (!artifact) {
    return (
      <main className={styles.reviewPage}>
        <h1>{viRuntimeCopy["components_result_publicReviewRoute.copy002"]}</h1>
        <p>{viRuntimeCopy["components_result_publicReviewRoute.copy003"]}</p>
      </main>
    );
  }
  return (
    <Flow3Provider projectId={artifact.projectId}>
      <ReviewerScreen
        token={token}
        invitedVersionId={artifact.projectVersionId}
      />
    </Flow3Provider>
  );
}
