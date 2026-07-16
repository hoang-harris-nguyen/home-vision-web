"use client";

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
  const [artifact, setArtifact] = useState<ReviewSessionArtifact | null | undefined>();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setArtifact(parseReviewSessionArtifact(sessionStorage.getItem(reviewArtifactKey(token)), token));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [token]);

  if (artifact === undefined) {
    return <main className={styles.reviewPage} aria-busy="true"><p>Đang mở bản review…</p></main>;
  }
  if (!artifact) {
    return <main className={styles.reviewPage}><h1>Bản review không khả dụng.</h1><p>Đây là mô phỏng chỉ hoạt động trong đúng phiên trình duyệt đã tạo lời mời.</p></main>;
  }
  return (
    <Flow3Provider projectId={artifact.projectId}>
      <ReviewerScreen token={token} invitedVersionId={artifact.projectVersionId} />
    </Flow3Provider>
  );
}
