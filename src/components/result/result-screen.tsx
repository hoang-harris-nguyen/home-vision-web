"use client";

import Link from "next/link";
import { ConceptDiagram } from "./concept-diagram";
import { useFlow3 } from "./flow3-provider";
import { Flow3Shell } from "./flow3-shell";
import type { RecommendationView } from "./result-flow-model";
import styles from "./flow3.module.css";
import { useSurfaceFocus } from "./use-surface-focus";

const analysisSteps = [
  ["Tổng hợp Home DNA", "Kết nối facts, constraints, priorities và unknowns."],
  ["Kiểm tra xung đột", "Tìm nhu cầu có thể cạnh tranh cùng nguồn lực."],
  ["Kiểm tra ranh giới", "Gắn confidence và phần cần chuyên gia xác minh."],
] as const;

function RecommendationCard({ item }: { item: RecommendationView }) {
  return (
    <article className={styles.recommendation}>
      <span className={styles.rank}>{item.rank}</span>
      <div>
        <h2>{item.title}</h2>
        <p>{item.rationale}</p>
        <div className={styles.referenceList} aria-label="Căn cứ đầu vào">
          {item.inputRefs.map((reference) => <span key={reference.id}>{reference.label}</span>)}
        </div>
        <dl className={styles.anatomy}>
          <div><dt>Lợi ích dự kiến</dt><dd>{item.expectedBenefit}</dd></div>
          <div><dt>Trade-off</dt><dd>{item.tradeOffs.join(" ")}</dd></div>
          <div><dt>Confidence · {item.confidence}</dt><dd>{item.confidenceReason}</dd></div>
          <div><dt>Cần chuyên gia kiểm tra</dt><dd>{item.professionalChecks.join(" · ")}</dd></div>
        </dl>
      </div>
    </article>
  );
}

export function AnalysisScreen({ projectId }: { projectId: string }) {
  const { state, dispatch } = useFlow3();
  const { analysis } = state;
  const headingRef = useSurfaceFocus("analysis");
  const activeLabels = [
    "tổng hợp Home DNA",
    "kiểm tra xung đột",
    "kiểm tra ranh giới",
  ];
  return (
    <Flow3Shell projectId={projectId} currentStage={0}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Flow 3 · Phân tích có thể kiểm tra</p>
        <h1 ref={headingRef} tabIndex={-1}>Biến Home DNA thành quyết định có căn cứ.</h1>
        <p>Ba bước có tên rõ ràng; không phần trăm giả và không tự điền dữ liệu chưa biết.</p>
      </header>
      <ol className={styles.analysisList} aria-live="polite">
        {analysisSteps.map(([title, description], index) => {
          const complete = analysis.status === "SUCCEEDED" || index < analysis.currentStep;
          const active = analysis.status === "RUNNING" && index === analysis.currentStep;
          return (
            <li className={active ? styles.activeStep : undefined} key={title}>
              <span aria-hidden="true">{complete ? "✓" : index + 1}</span>
              <div><strong>{title}</strong><small>{description}</small></div>
              <em>{complete ? "Đã xong" : active ? `Đang ${activeLabels[analysis.currentStep]}` : "Đang chờ"}</em>
            </li>
          );
        })}
      </ol>
      <p className={styles.notice}>Bạn có thể rời trang. Job mẫu có ID ổn định và tiếp tục từ trạng thái đã lưu trong phiên.</p>
      <div className={styles.actions}>
        {analysis.status === "PENDING" ? (
          <button className={styles.primary} onClick={() => dispatch({ type: "START_ANALYSIS" })}>Bắt đầu phân tích</button>
        ) : analysis.status === "RUNNING" ? (
          <button className={styles.primary} onClick={() => dispatch({ type: "ADVANCE_ANALYSIS" })}>
            {analysis.currentStep === 2 ? "Hoàn tất kiểm tra" : "Tiếp tục kiểm tra"}
          </button>
        ) : (
          <Link className={styles.primary} href={`/projects/${projectId}/results`}>Xem kết quả</Link>
        )}
      </div>
    </Flow3Shell>
  );
}

export function ResultScreen({ projectId }: { projectId: string }) {
  const { state, dispatch } = useFlow3();
  const { result } = state;
  const conflict =
    result.insight.kind === "CONFLICT" ? result.insight.conflict : null;
  const headingRef = useSurfaceFocus("result");
  return (
    <Flow3Shell projectId={projectId} currentStage={1}>
      <header className={styles.intro}>
        <span className={styles.boundaryTag}>Concept-only</span>
        <p className={styles.eyebrow}>Light Result · V1</p>
        <h1 ref={headingRef} tabIndex={-1}>Gia đình có một nền tảng rõ hơn để thảo luận.</h1>
        <p>Insight xuất hiện trước sơ đồ để tránh tạo cảm giác chính xác giả.</p>
      </header>
      {conflict ? (
        <article className={styles.conflict}>
          <p className={styles.eyebrow}>Điểm cần gia đình quyết định</p>
          <h2>{conflict.title}</h2>
          <p>{conflict.explanation}</p>
          <div className={styles.referenceList}>{conflict.inputRefs.map((reference) => <span key={reference.id}>{reference.label}</span>)}</div>
          <div className={styles.paths}>{conflict.paths.map((path) => <section key={path.title}><h3>{path.title}</h3><p>{path.benefit}</p><small>Đổi lại: {path.costOrTradeOff}</small></section>)}</div>
        </article>
      ) : (
        <article className={styles.conflict}><h2>Unknown có tác động lớn nhất</h2><p>{result.insight.kind === "HIGHEST_IMPACT_UNKNOWN" ? result.insight.unknown : null}</p></article>
      )}
      <section aria-labelledby="recommendations-title">
        <p className={styles.eyebrow}>Recommendation có căn cứ</p>
        <h2 id="recommendations-title" className={styles.sectionTitle}>Ba hướng ưu tiên</h2>
        <div className={styles.recommendationList}>{result.recommendations.map((item) => <RecommendationCard item={item} key={item.id} />)}</div>
      </section>
      <fieldset className={styles.choiceGroup}>
        <legend>Điểm xung đột này có giúp bạn nhìn rõ điều trước đây chưa rõ?</legend>
        <label><input type="radio" name="aha" checked={state.aha === "YES_NEW_DECISION"} onChange={() => dispatch({ type: "RECORD_AHA", value: "YES_NEW_DECISION" })} />Có, tôi thấy điều cần trao đổi</label>
        <label><input type="radio" name="aha" checked={state.aha === "NO_NEW_VALUE"} onChange={() => dispatch({ type: "RECORD_AHA", value: "NO_NEW_VALUE" })} />Chưa, kết quả chưa cho điều mới</label>
      </fieldset>
      <ConceptDiagram diagram={result.diagram} />
      <section className={styles.overall} aria-labelledby="overall-title">
        <p className={styles.eyebrow}>Xác nhận tổng thể</p>
        <h2 id="overall-title">Concept này có đúng hướng gia đình muốn tiếp tục thảo luận?</h2>
        <p>Xác nhận hướng không có nghĩa xác nhận kỹ thuật.</p>
        <fieldset className={styles.choiceGroup}>
          <legend>Chọn bước tiếp theo</legend>
          <label><input type="radio" name="overall" checked={state.overall === "CONFIRMED"} onChange={() => dispatch({ type: "SET_OVERALL", value: "CONFIRMED" })} />Đúng hướng để tiếp tục</label>
          <label><input type="radio" name="overall" checked={state.overall === "PAUSED"} onChange={() => dispatch({ type: "SET_OVERALL", value: "PAUSED" })} />Chưa sẵn sàng quyết định</label>
        </fieldset>
        <div className={styles.actions}>
          <Link className={styles.secondary} href={`/projects/${projectId}/home-dna`}>Cần sửa Home DNA</Link>
          {state.overall === "CONFIRMED" ? <Link className={styles.primary} href={`/projects/${projectId}/changes`}>Thử một thay đổi có kiểm soát</Link> : null}
        </div>
      </section>
    </Flow3Shell>
  );
}
