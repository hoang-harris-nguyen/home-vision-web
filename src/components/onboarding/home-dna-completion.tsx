import Link from "next/link";
import type { Ref } from "react";
import type {
  ConfirmedHomeDnaSnapshot,
  HomeDnaFollowup,
} from "./home-dna-model";
import styles from "./home-dna.module.css";

export function HomeDnaFollowupView({
  question,
  index,
  total,
  onNext,
  onBack,
  headingRef,
}: {
  question: HomeDnaFollowup;
  index: number;
  total: number;
  onNext: () => void;
  onBack: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const isLast = index === total - 1;

  return (
    <section className={styles.followup}>
      <p className={styles.eyebrow}>Câu hỏi bổ sung · {index + 1}/{total}</p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>{question.title}</h1>
      <p className={styles.followupReason}>Vì sao hỏi: {question.reason}</p>
      <p className={styles.followupNote}>
        Hiện tại câu này được giữ là “Chưa biết”. Bạn vẫn có thể tiếp tục phân tích.
      </p>
      <div className={styles.actions}>
        <button className={styles.primaryAction} type="button" onClick={onNext}>
          {isLast ? "Sẵn sàng phân tích" : "Câu tiếp theo"}
        </button>
        <button className={styles.textButton} type="button" onClick={onBack}>
          Quay lại kiểm tra
        </button>
      </div>
    </section>
  );
}

export function HomeDnaConfirmedView({
  snapshot,
  headingRef,
  onContinue,
}: {
  snapshot: ConfirmedHomeDnaSnapshot;
  headingRef: Ref<HTMLHeadingElement>;
  onContinue: () => void;
}) {
  return (
    <section className={styles.handoff} aria-labelledby="home-dna-stage-title">
      <p className={styles.eyebrow}>Home DNA · Snapshot trong phiên</p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        Bản xác nhận demo trong phiên đã sẵn sàng
      </h1>
      <p>
        Đây là snapshot cục bộ và xác định từ câu trả lời hiện tại, chỉ dùng cho
        phiên demo này. Đây không phải xác nhận từ máy chủ hay dữ liệu dự án chính thức.
      </p>
      <p className={styles.snapshotMeta}>
        Nguồn: mock theo API contract · Schema {snapshot.schemaVersion}
      </p>
      <button className={styles.primaryAction} type="button" onClick={onContinue}>
        Chuyển sang bước bàn giao
      </button>
    </section>
  );
}

export function HomeDnaHandoff({
  projectId,
  headingRef,
}: {
  projectId: string;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  return (
    <section className={styles.handoff} aria-labelledby="home-dna-stage-title">
      <p className={styles.eyebrow}>Home DNA · Snapshot demo đã khóa trong phiên</p>
      <h1 id="home-dna-stage-title" ref={headingRef} tabIndex={-1}>
        Sẵn sàng chuyển sang phân tích
      </h1>
      <p>
        Home DNA đã đủ để Flow 3 phân tích các ràng buộc và cơ hội. Những điểm
        chưa rõ vẫn được giữ nguyên, không bị hệ thống tự suy đoán.
      </p>
      <Link
        className={styles.primaryAction}
        href={`/projects/${projectId}/analysis`}
      >
        Tiếp tục Flow 3
      </Link>
    </section>
  );
}
