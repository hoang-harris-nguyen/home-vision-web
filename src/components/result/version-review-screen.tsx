"use client";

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
    return <Flow3Shell projectId={projectId} currentStage={4}><header className={styles.intro}><p className={styles.eyebrow}>Phiên bản</p><h1 ref={headingRef} tabIndex={-1}>Chưa có phiên bản thay đổi để so sánh.</h1></header><Link className={styles.primary} href={`/projects/${projectId}/changes`}>Tạo impact preview</Link></Flow3Shell>;
  }
  return (
    <Flow3Shell projectId={projectId} currentStage={4}>
      <header className={styles.intro}><p className={styles.eyebrow}>Immutable versions</p><h1 ref={headingRef} tabIndex={-1}>So sánh quyết định, không chỉ hai hình ảnh.</h1><p>Restore chỉ đổi phiên bản hiện hành; không xóa hoặc sửa lịch sử.</p></header>
      <div className={styles.versionGrid}>
        {state.versions.map((version) => {
          const current = version.id === state.currentProjectVersionId;
          return <article aria-label={version.label} className={current ? styles.currentVersion : undefined} key={version.id}>
            <header><h2>{version.label}</h2><span>{current ? "Current" : "Có thể khôi phục"}</span></header>
            <ConceptDiagram diagram={version.result.diagram} />
            <h3>Thay đổi</h3><ul>{version.changed.length ? version.changed.map((item) => <li key={item}>{item}</li>) : <li>Concept mốc trước thay đổi</li>}</ul>
            <h3>Giữ nguyên</h3><ul>{version.retained.map((item) => <li key={item}>{item}</li>)}</ul>
            {!current ? <button className={styles.secondaryButton} type="button" onClick={() => dispatch({ type: "SELECT_VERSION", versionId: version.id })}>{version.versionNumber === 1 ? "Khôi phục V1" : "Chọn lại V2"}</button> : null}
          </article>;
        })}
      </div>
      <p className={styles.notice}><strong>Constraint retention:</strong> vị trí tương đối bếp–ăn, lối đi và khoảng đệm riêng tư vẫn được giữ.</p>
      <div className={styles.actions}><button className={styles.primary} type="button" onClick={createReviewInvitation}>Tạo bản review trong phiên này</button></div>
    </Flow3Shell>
  );
}

export function OwnerReviewScreen({ projectId }: { projectId: string }) {
  const { state } = useFlow3();
  const headingRef = useSurfaceFocus("owner-review");
  const invitation = state.reviewInvitation;
  const invited = state.versions.find((version) => version.id === invitation?.projectVersionId);
  if (!invitation || !invited) return null;
  const token = reviewToken(invitation.reviewUrl);
  return (
    <Flow3Shell projectId={projectId} currentStage={5}>
      <header className={styles.intro}><p className={styles.eyebrow}>Mô phỏng review · Một người cùng quyết định</p><h1 ref={headingRef} tabIndex={-1}>Nhận một quyết định, không mở chuỗi chat mới.</h1><p>Bản chỉ đọc được gắn cố định với {invited.label}.</p></header>
      <div className={styles.shareCard}><div><strong>Review {invited.label}</strong><small>Chỉ hoạt động trong tab và phiên trình duyệt này</small><code>/review/{token}</code></div><Link className={styles.primary} href={`/review/${token}`} prefetch={false}>Mở bản review mô phỏng</Link></div>
      {state.reviewResponse ? <article className={styles.reviewSummary}><p className={styles.eyebrow}>Phản hồi đã nhận</p><h2>{state.reviewResponse.decision}</h2><p>{state.reviewResponse.note || "Không có ghi chú."}</p><small>Gắn với {state.reviewResponse.projectVersionId}</small></article> : <p className={styles.notice}>Chưa có phản hồi. Production sẽ enforce expiry và revoke ở server.</p>}
    </Flow3Shell>
  );
}

export function ReviewerScreen({ token, invitedVersionId }: { token: string; invitedVersionId: string }) {
  const { state, dispatch, hydrated } = useFlow3();
  const [response, setResponse] = useState<ReviewResponse | "">("");
  const [note, setNote] = useState("");
  const current = state.versions.find((version) => version.id === invitedVersionId);
  const headingRef = useSurfaceFocus(state.reviewResponse ? "review-complete" : "review-form");
  if (!hydrated) return <main className={styles.reviewPage} aria-busy="true"><p>Đang mở bản review…</p></main>;
  if (!current || !state.reviewInvitation || reviewToken(state.reviewInvitation.reviewUrl) !== token || state.reviewInvitation.projectVersionId !== invitedVersionId) {
    return <main className={styles.reviewPage}><h1 ref={headingRef} tabIndex={-1}>Bản review không còn khả dụng.</h1><p>Dữ liệu lời mời không khớp với phiên hiện tại.</p></main>;
  }
  if (state.reviewResponse) {
    return <main className={styles.reviewPage}><p className={styles.eyebrow}>Mô phỏng review trong phiên · {token}</p><h1 ref={headingRef} tabIndex={-1}>Cảm ơn bạn đã phản hồi.</h1><p>Phản hồi {state.reviewResponse.decision} đã được ghi nhận cho V{current.versionNumber}.</p><ConceptBoundary /></main>;
  }
  return (
    <main className={styles.reviewPage}>
      <header className={styles.intro}><p className={styles.eyebrow}>Mô phỏng review trong phiên · Chỉ đọc</p><h1 ref={headingRef} tabIndex={-1}>{current.label}</h1><p>Bạn chỉ đang review concept hiện hành; không thể sửa Home DNA, tạo thay đổi hay restore phiên bản.</p></header>
      <ConceptDiagram diagram={current.result.diagram} />
      <fieldset className={styles.choiceGroup}><legend>Phản hồi của bạn</legend>{([['AGREE','Đồng ý'],['CONCERN','Có lo ngại'],['QUESTION','Cần hỏi lại']] as const).map(([value,label]) => <label key={value}><input type="radio" name="response" checked={response === value} onChange={() => setResponse(value)} />{label}</label>)}</fieldset>
      <div className={styles.textField}><label htmlFor="review-note">Ghi chú ngắn</label><textarea id="review-note" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></div>
      <div className={styles.actions}><button className={styles.primary} disabled={!response} type="button" onClick={() => response && dispatch({ type: "SUBMIT_REVIEW", response, note })}>Gửi phản hồi</button></div>
      <ConceptBoundary />
    </main>
  );
}
