"use client";

import Link from "next/link";
import { useState } from "react";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ConceptDiagram } from "./concept-diagram";
import { Flow3Shell } from "./flow3-shell";
import { useFlow3 } from "./flow3-provider";
import type { ReviewResponse } from "./result-flow-model";
import styles from "./flow3.module.css";
import { useSurfaceFocus } from "./use-surface-focus";

export function VersionScreen({ projectId }: { projectId: string }) {
  const { state, dispatch } = useFlow3();
  const headingRef = useSurfaceFocus("versions");
  if (state.versions.length < 2) {
    return <Flow3Shell projectId={projectId} currentStage={4}><header className={styles.intro}><p className={styles.eyebrow}>Phiên bản</p><h1 ref={headingRef} tabIndex={-1}>Chưa có phiên bản thay đổi để so sánh.</h1></header><Link className={styles.primary} href={`/du-an/${projectId}/thay-doi`}>Tạo impact preview</Link></Flow3Shell>;
  }
  return (
    <Flow3Shell projectId={projectId} currentStage={4}>
      <header className={styles.intro}><p className={styles.eyebrow}>Immutable versions</p><h1 ref={headingRef} tabIndex={-1}>So sánh quyết định, không chỉ hai hình ảnh.</h1><p>Restore chỉ đổi phiên bản hiện hành; không xóa hoặc sửa lịch sử.</p></header>
      <div className={styles.versionGrid}>
        {state.versions.map((version) => {
          const current = version.id === state.currentProjectVersionId;
          return <article aria-label={version.label} className={current ? styles.currentVersion : undefined} key={version.id}>
            <header><h2>{version.label}</h2><span>{current ? "Current" : "Có thể khôi phục"}</span></header>
            <ConceptDiagram diagram={version.diagram} />
            <h3>Thay đổi</h3><ul>{version.changed.length ? version.changed.map((item) => <li key={item}>{item}</li>) : <li>Concept mốc trước thay đổi</li>}</ul>
            <h3>Giữ nguyên</h3><ul>{version.retained.map((item) => <li key={item}>{item}</li>)}</ul>
            {!current ? <button className={styles.secondaryButton} type="button" onClick={() => dispatch({ type: "SELECT_VERSION", versionId: version.id })}>{version.id.endsWith("v1") ? "Khôi phục V1" : "Chọn lại V2"}</button> : null}
          </article>;
        })}
      </div>
      <p className={styles.notice}><strong>Constraint retention:</strong> vị trí tương đối bếp–ăn, lối đi và khoảng đệm riêng tư vẫn được giữ.</p>
      <div className={styles.actions}><Link className={styles.primary} href={`/du-an/${projectId}/review`} onClick={() => dispatch({ type: "OPEN_REVIEW" })}>Giữ phiên bản hiện hành và mời review</Link></div>
    </Flow3Shell>
  );
}

export function OwnerReviewScreen({ projectId }: { projectId: string }) {
  const { state } = useFlow3();
  const headingRef = useSurfaceFocus("owner-review");
  const current = state.versions.find((version) => version.id === state.currentProjectVersionId)!;
  return (
    <Flow3Shell projectId={projectId} currentStage={5}>
      <header className={styles.intro}><p className={styles.eyebrow}>Private review · Một người cùng quyết định</p><h1 ref={headingRef} tabIndex={-1}>Chia sẻ để nhận một quyết định, không mở chuỗi chat mới.</h1><p>Link mẫu chỉ đọc, gắn với {current.label} và mô phỏng hạn dùng 7 ngày.</p></header>
      <div className={styles.shareCard}><div><strong>Review {current.label}</strong><small>Chỉ đọc · Hết hạn sau 7 ngày</small><code>/review/review-{projectId}</code></div><Link className={styles.primary} href={`/review/review-${projectId}`}>Mở link review</Link></div>
      {state.reviewResponse ? <article className={styles.reviewSummary}><p className={styles.eyebrow}>Phản hồi đã nhận</p><h2>{state.reviewResponse.response}</h2><p>{state.reviewResponse.note || "Không có ghi chú."}</p><small>Gắn với {state.reviewResponse.projectVersionId}</small></article> : <p className={styles.notice}>Chưa có phản hồi. Production sẽ enforce expiry và revoke ở server.</p>}
    </Flow3Shell>
  );
}

export function ReviewerScreen({ token }: { token: string }) {
  const { state, dispatch } = useFlow3();
  const [response, setResponse] = useState<ReviewResponse | "">("");
  const [note, setNote] = useState("");
  const current = state.versions.find((version) => version.id === state.currentProjectVersionId)!;
  const headingRef = useSurfaceFocus(state.reviewResponse ? "review-complete" : "review-form");
  if (state.reviewResponse) {
    return <main className={styles.reviewPage}><p className={styles.eyebrow}>Private review · {token}</p><h1 ref={headingRef} tabIndex={-1}>Cảm ơn bạn đã phản hồi.</h1><p>Phản hồi {state.reviewResponse.response} đã được ghi nhận cho {current.id.endsWith("v2") ? "V2" : "V1"}.</p><ConceptBoundary /></main>;
  }
  return (
    <main className={styles.reviewPage}>
      <header className={styles.intro}><p className={styles.eyebrow}>Private review · Chỉ đọc</p><h1 ref={headingRef} tabIndex={-1}>{current.label}</h1><p>Bạn chỉ đang review concept hiện hành; không thể sửa Home DNA, tạo thay đổi hay restore phiên bản.</p></header>
      <ConceptDiagram diagram={current.diagram} />
      <fieldset className={styles.choiceGroup}><legend>Phản hồi của bạn</legend>{([['AGREE','Đồng ý'],['CONCERN','Có lo ngại'],['QUESTION','Cần hỏi lại']] as const).map(([value,label]) => <label key={value}><input type="radio" name="response" checked={response === value} onChange={() => setResponse(value)} />{label}</label>)}</fieldset>
      <div className={styles.textField}><label htmlFor="review-note">Ghi chú ngắn</label><textarea id="review-note" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></div>
      <div className={styles.actions}><button className={styles.primary} disabled={!response} type="button" onClick={() => response && dispatch({ type: "SUBMIT_REVIEW", response, note })}>Gửi phản hồi</button></div>
      <ConceptBoundary />
    </main>
  );
}
