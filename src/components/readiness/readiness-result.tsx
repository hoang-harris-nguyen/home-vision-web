import Link from "next/link";
import type { RefObject } from "react";
import styles from "@/app/bat-dau/readiness.module.css";
import { outOfScopeContent } from "./readiness-content";
import type { ReadinessResult } from "./readiness-model";

type ReadinessResultProps = {
  outcome: Exclude<ReadinessResult, { status: "incomplete" }>;
  focusTargetRef: RefObject<HTMLElement | null>;
  onAdjust: () => void;
  onRestart: () => void;
};

export function ReadinessResultView({
  outcome,
  focusTargetRef,
  onAdjust,
  onRestart,
}: ReadinessResultProps) {
  if (outcome.status === "qualified") {
    return (
      <section className={styles.resultPanel} aria-labelledby="result-title">
        <p className={styles.resultLabel}>Kết quả kiểm tra</p>
        <h2
          id="result-title"
          ref={(node) => {
            focusTargetRef.current = node;
          }}
          tabIndex={-1}
        >
          Home Vision phù hợp với giai đoạn hiện tại của bạn.
        </h2>
        <p>
          Home Vision có thể giúp gia đình làm rõ nhu cầu và tạo concept để
          thảo luận. Kết quả không phải bản vẽ thi công và cần kiến trúc sư kiểm
          tra.
        </p>
        <div className={styles.prototypeNotice}>
          Đây là readiness check của prototype. Bước tạo tài khoản và dự án chưa
          được kết nối trong phiên bản này.
        </div>
        <div className={styles.resultActions}>
          <Link className={styles.primaryAction} href="/#vi-du">
            Xem Home Vision Brief mẫu
          </Link>
          <button
            className={styles.textButton}
            type="button"
            onClick={onRestart}
          >
            Làm lại kiểm tra
          </button>
        </div>
      </section>
    );
  }

  const content = outOfScopeContent[outcome.reason];
  return (
    <section className={styles.resultPanel} aria-labelledby="result-title">
      <p className={styles.resultLabel}>Kết quả kiểm tra</p>
      <h2
        id="result-title"
        ref={(node) => {
          focusTargetRef.current = node;
        }}
        tabIndex={-1}
      >
        {content.title}
      </h2>
      <p>{content.body}</p>
      <div className={styles.guidance}>{content.guidance}</div>
      <div className={styles.resultActions}>
        <button
          className={styles.primaryAction}
          type="button"
          onClick={onAdjust}
        >
          Điều chỉnh câu trả lời
        </button>
        <Link className={styles.textButton} href="/">
          Về trang chủ
        </Link>
      </div>
    </section>
  );
}
