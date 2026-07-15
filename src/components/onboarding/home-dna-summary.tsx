import Link from "next/link";
import styles from "./home-dna.module.css";
import type { HomeDnaSummary } from "./home-dna-model";

function SummaryGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <section className={styles.summaryGroup}>
      <h3>{title}</h3>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>Chưa có thông tin ở nhóm này.</p>
      )}
    </section>
  );
}

export function HomeDnaSummaryView({ summary }: { summary: HomeDnaSummary }) {
  return (
    <div className={styles.summaryGrid}>
      <SummaryGroup title="Điều đã biết" items={summary.facts} />
      <SummaryGroup title="Điều phải giữ" items={summary.hardConstraints} />
      <SummaryGroup
        title="Điều đang ưu tiên"
        items={summary.flexiblePriorities}
      />
      <SummaryGroup title="Điều chưa rõ" items={summary.unknowns} />
    </div>
  );
}

export function LightResult({
  summary,
  onRestart,
}: {
  summary: HomeDnaSummary;
  onRestart: () => void;
}) {
  return (
    <section className={styles.result} aria-labelledby="light-result-title">
      <p className={styles.eyebrow}>Home DNA đầu tiên</p>
      <h2 id="light-result-title" tabIndex={-1}>
        Gia đình bạn đã có một nền tảng để thảo luận.
      </h2>
      <p>
        Kết quả này phản ánh các câu trả lời vừa xác nhận. Đây là concept để thảo
        luận, không phải bản vẽ thi công.
      </p>

      <HomeDnaSummaryView summary={summary} />

      <article className={styles.insight}>
        <p>Điểm cần làm rõ</p>
        <h3>{summary.insight.title}</h3>
        <p>{summary.insight.body}</p>
        <small>
          Căn cứ: những ưu tiên và thông tin khu đất bạn vừa cung cấp. Kiến trúc
          sư cần xác minh khi chuyển sang thiết kế kỹ thuật.
        </small>
      </article>

      <fieldset className={styles.ahaCheck}>
        <legend>Điều này có giúp bạn nhìn rõ hơn một điểm trước đây chưa rõ?</legend>
        <label>
          <input type="radio" name="aha" value="yes" />
          Có, tôi đã thấy một điểm cần trao đổi thêm
        </label>
        <label>
          <input type="radio" name="aha" value="no" />
          Chưa, kết quả này chưa cho tôi điều mới
        </label>
      </fieldset>

      <div className={styles.resultActions}>
        <Link className={styles.primaryAction} href="/#sample-brief">
          Xem phác thảo concept đầu tiên
        </Link>
        <button className={styles.textButton} type="button" onClick={onRestart}>
          Làm lại Home DNA
        </button>
      </div>
    </section>
  );
}
