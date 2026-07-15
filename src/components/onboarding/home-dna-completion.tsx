import Link from "next/link";
import type { HomeDnaFollowup } from "./home-dna-model";
import styles from "./home-dna.module.css";

export function HomeDnaFollowupView({
  question,
  index,
  total,
  onNext,
  onBack,
}: {
  question: HomeDnaFollowup;
  index: number;
  total: number;
  onNext: () => void;
  onBack: () => void;
}) {
  const isLast = index === total - 1;

  return (
    <section className={styles.followup}>
      <p className={styles.eyebrow}>Câu hỏi bổ sung · {index + 1}/{total}</p>
      <h1 id="home-dna-stage-title" tabIndex={-1}>{question.title}</h1>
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

export function HomeDnaHandoff({ projectId }: { projectId: string }) {
  return (
    <section className={styles.handoff} aria-labelledby="home-dna-stage-title">
      <p className={styles.eyebrow}>Home DNA · Đã xác nhận</p>
      <h1 id="home-dna-stage-title" tabIndex={-1}>
        Sẵn sàng chuyển sang phân tích
      </h1>
      <p>
        Home DNA đã đủ để Flow 3 phân tích các ràng buộc và cơ hội. Những điểm
        chưa rõ vẫn được giữ nguyên, không bị hệ thống tự suy đoán.
      </p>
      <Link
        className={styles.primaryAction}
        href={`/du-an/${projectId}/phan-tich`}
      >
        Tiếp tục Flow 3
      </Link>
    </section>
  );
}
