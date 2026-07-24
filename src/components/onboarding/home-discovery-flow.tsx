"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { components } from "@/api/generated/schema";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import styles from "./home-discovery.module.css";

type Discovery = components["schemas"]["HomeDiscoveryDto"];
type Question = components["schemas"]["HomeDiscoveryQuestionDto"];
type Client = Pick<
  ReturnType<typeof createApiClient>,
  "saveProjectHomeDiscoveryAnswer" | "advanceProjectHomeDiscovery"
>;

export function HomeDiscoveryFlow({
  projectId,
  projectName,
  initialIntake,
  client,
}: {
  projectId: string;
  projectName: string;
  initialIntake: components["schemas"]["HomeDnaDraftStateDto"];
  client: Client;
}) {
  const [discovery, setDiscovery] = useState(initialIntake.discovery);
  const [version, setVersion] = useState(initialIntake.optimisticVersion);
  const [questionId, setQuestionId] = useState(
    () => firstUnanswered(initialIntake.discovery)?.id ?? null,
  );
  const [selection, setSelection] = useState<string[]>([]);
  const [otherText, setOtherText] = useState("");
  const [state, setState] = useState<
    "IDLE" | "SAVING" | "THINKING" | "ERROR" | "CONFLICT"
  >("IDLE");

  const layerQuestions = useMemo(
    () =>
      discovery.questions.filter(
        ({ layer }) => layer === discovery.currentLayer,
      ),
    [discovery],
  );
  const question =
    layerQuestions.find(({ id }) => id === questionId) ??
    (questionId ? undefined : firstUnanswered(discovery));
  const answered = new Set(discovery.answers.map(({ questionId }) => questionId));
  const completedCount = layerQuestions.filter(({ id }) =>
    answered.has(id),
  ).length;
  const stages = [1, 2, 3].map((layer) => ({
    id: `layer-${layer}`,
    label:
      layer === 1
        ? "Nền tảng"
        : layer === 2
          ? "Đào sâu"
          : "Kiểm chứng",
    status:
      discovery.status === "COMPLETED" || layer < discovery.currentLayer
        ? ("complete" as const)
        : layer === discovery.currentLayer
          ? ("current" as const)
          : ("upcoming" as const),
    detail:
      layer === 1
        ? "Điều quan trọng với bạn"
        : layer === 2
          ? "Câu hỏi theo câu trả lời"
          : "Làm rõ đánh đổi",
  }));

  function openQuestion(next: Question) {
    const existing = discovery.answers.find(
      ({ questionId: savedId }) => savedId === next.id,
    );
    setQuestionId(next.id);
    setSelection(existing?.selectedOptionIds ?? []);
    setOtherText(existing?.otherText ?? "");
    setState("IDLE");
  }

  function toggleOption(nextQuestion: Question, optionId: string) {
    setState("IDLE");
    if (nextQuestion.selectionMode === "SINGLE" || optionId === "unsure") {
      setSelection([optionId]);
      if (optionId !== "other") setOtherText("");
      return;
    }
    setSelection((current) => {
      const withoutUnsure = current.filter((id) => id !== "unsure");
      if (withoutUnsure.includes(optionId)) {
        if (optionId === "other") setOtherText("");
        return withoutUnsure.filter((id) => id !== optionId);
      }
      const suggestionCount = withoutUnsure.filter(
        (id) => id !== "other",
      ).length;
      if (optionId !== "other" && suggestionCount >= nextQuestion.maxSelections) {
        return withoutUnsure;
      }
      return [...withoutUnsure, optionId];
    });
  }

  async function saveAnswer() {
    if (
      !question ||
      selection.length === 0 ||
      (selection.includes("other") && !otherText.trim())
    ) {
      setState("ERROR");
      return;
    }
    setState("SAVING");
    try {
      const saved = await client.saveProjectHomeDiscoveryAnswer(
        projectId,
        question.id,
        {
          expectedVersion: version,
          selectedOptionIds: selection,
          ...(selection.includes("other")
            ? { otherText: otherText.trim() }
            : {}),
        },
      );
      setDiscovery(saved);
      setVersion((current) => current + 1);
      const next = firstUnanswered(saved);
      if (next) openQuestionFrom(saved, next);
      else {
        setQuestionId(null);
        setSelection([]);
        setOtherText("");
        setState("IDLE");
      }
    } catch (error) {
      setState(
        error instanceof ApiRequestError &&
          error.code === "PROJECT_VERSION_CONFLICT"
          ? "CONFLICT"
          : "ERROR",
      );
    }
  }

  function openQuestionFrom(source: Discovery, next: Question) {
    const existing = source.answers.find(
      ({ questionId: savedId }) => savedId === next.id,
    );
    setQuestionId(next.id);
    setSelection(existing?.selectedOptionIds ?? []);
    setOtherText(existing?.otherText ?? "");
    setState("IDLE");
  }

  async function advanceLayer() {
    setState("THINKING");
    try {
      const advanced = await client.advanceProjectHomeDiscovery(projectId, {
        expectedVersion: version,
      });
      setDiscovery(advanced);
      setVersion((current) => current + 1);
      const next = firstUnanswered(advanced);
      if (next) openQuestionFrom(advanced, next);
      else setState("IDLE");
    } catch (error) {
      setState(
        error instanceof ApiRequestError &&
          error.code === "PROJECT_VERSION_CONFLICT"
          ? "CONFLICT"
          : "ERROR",
      );
    }
  }

  const currentIndex = question
    ? layerQuestions.findIndex(({ id }) => id === question.id)
    : -1;

  return (
    <ProjectFlowShell
      homeHref="/"
      homeLabel="Home Vision"
      projectName={projectName}
      projectHref={`/projects/${projectId}`}
      projectBackLabel="Về tổng quan dự án"
      continueLater={<Link href={`/projects/${projectId}`}>Tiếp tục sau</Link>}
      stageLabel="Ba lớp khám phá nhu cầu"
      stages={stages}
      reflectionLabel="Tiến độ khám phá"
      reflection={
        <div className={styles.reflection}>
          <strong>Layer {discovery.currentLayer} / 3</strong>
          <p>
            {completedCount}/{layerQuestions.length} câu đã hoàn thành
          </p>
          <p>
            AI chỉ nhận câu hỏi và câu trả lời đã chuẩn hóa để tạo bước tiếp
            theo.
          </p>
        </div>
      }
      boundary={<ConceptBoundary />}
      saveStatus={
        state === "SAVING"
          ? "Đang lưu…"
          : state === "THINKING"
            ? "AI đang phân tích…"
            : "Đã lưu"
      }
      lang="vi"
    >
      <div className={styles.flow}>
        {discovery.status === "COMPLETED" && discovery.synthesis ? (
          <DiscoveryResult synthesis={discovery.synthesis} />
        ) : state === "THINKING" ? (
          <Thinking layer={discovery.currentLayer} />
        ) : question ? (
          <>
            <header className={styles.header}>
              <p className={styles.eyebrow}>
                Layer {discovery.currentLayer} · Câu {currentIndex + 1}/
                {layerQuestions.length}
              </p>
              <h1>{question.prompt}</h1>
              <p>{question.purpose}</p>
            </header>
            <fieldset className={styles.choices}>
              <legend className={styles.visuallyHidden}>
                Chọn câu trả lời
              </legend>
              {question.options.map((option) => (
                <label className={styles.choice} key={option.id}>
                  <input
                    checked={selection.includes(option.id)}
                    name={question.id}
                    type={
                      question.selectionMode === "SINGLE"
                        ? "radio"
                        : "checkbox"
                    }
                    onChange={() => toggleOption(question, option.id)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>
            {selection.includes("other") ? (
              <label className={styles.other}>
                <span>Chia sẻ theo cách của bạn</span>
                <textarea
                  maxLength={500}
                  rows={4}
                  value={otherText}
                  onChange={(event) => setOtherText(event.target.value)}
                />
              </label>
            ) : null}
            {question.selectionMode === "MULTIPLE" ? (
              <p className={styles.hint}>
                Chọn tối đa {question.maxSelections} gợi ý. “Khác” không tính
                vào giới hạn.
              </p>
            ) : null}
            <StatusMessage state={state} />
            <div className={styles.actions}>
              <button
                className={styles.primary}
                disabled={state === "SAVING"}
                type="button"
                onClick={saveAnswer}
              >
                {state === "SAVING" ? "Đang lưu…" : "Tiếp tục"}
              </button>
              {currentIndex > 0 ? (
                <button
                  className={styles.secondary}
                  type="button"
                  onClick={() => openQuestion(layerQuestions[currentIndex - 1])}
                >
                  Quay lại
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <section className={styles.layerComplete}>
            <p className={styles.eyebrow}>Layer {discovery.currentLayer} hoàn tất</p>
            <h1>
              {discovery.currentLayer < 3
                ? "Sẵn sàng cho lớp câu hỏi tiếp theo"
                : "Sẵn sàng tổng hợp Home DNA"}
            </h1>
            <p>
              AI sẽ chỉ dùng các câu trả lời vừa lưu để tạo câu hỏi thích ứng
              hoặc bản tổng hợp cuối.
            </p>
            <button className={styles.primary} type="button" onClick={advanceLayer}>
              {discovery.currentLayer < 3
                ? `Phân tích và mở Layer ${discovery.currentLayer + 1}`
                : "Phân tích tổng thể"}
            </button>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => openQuestion(layerQuestions.at(-1)!)}
            >
              Xem lại câu trả lời
            </button>
            <StatusMessage state={state} />
          </section>
        )}
      </div>
    </ProjectFlowShell>
  );
}

function firstUnanswered(discovery: Discovery): Question | undefined {
  const answered = new Set(discovery.answers.map(({ questionId }) => questionId));
  return discovery.questions.find(
    ({ id, layer }) =>
      layer === discovery.currentLayer && !answered.has(id),
  );
}

function StatusMessage({
  state,
}: {
  state: "IDLE" | "SAVING" | "THINKING" | "ERROR" | "CONFLICT";
}) {
  if (state === "CONFLICT") {
    return (
      <p className={styles.error} role="alert">
        Dự án đã thay đổi ở nơi khác. Tải lại trang để tiếp tục an toàn.
      </p>
    );
  }
  if (state === "ERROR") {
    return (
      <p className={styles.error} role="alert">
        Chưa thể lưu câu trả lời. Kiểm tra lựa chọn và thử lại.
      </p>
    );
  }
  return null;
}

function Thinking({ layer }: { layer: number }) {
  return (
    <section className={styles.thinking} aria-live="polite" role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <p className={styles.eyebrow}>AI đang phân tích</p>
      <h1>
        {layer < 3
          ? "Đang chuẩn bị câu hỏi phù hợp với bạn"
          : "Đang kết nối các nhu cầu thành Home DNA"}
      </h1>
      <p>
        Quá trình có thể mất khoảng một phút. Không có quyền truy cập code hay
        database được cấp cho AI.
      </p>
    </section>
  );
}

function DiscoveryResult({
  synthesis,
}: {
  synthesis: components["schemas"]["HomeDiscoverySynthesisDto"];
}) {
  const sections = [
    ["Khoảnh khắc có ý nghĩa", synthesis.meaningfulMoments],
    ["Nhu cầu cốt lõi", synthesis.coreNeeds],
    ["Ưu tiên", synthesis.priorities],
    ["Điểm cần cân bằng", synthesis.tensions],
    ["Nguyên tắc thiết kế", synthesis.designPrinciples],
    ["Hướng trải nghiệm", synthesis.experienceDirections],
    ["Điều còn cần làm rõ", synthesis.openQuestions],
  ] as const;
  return (
    <section className={styles.result}>
      <p className={styles.eyebrow}>Home DNA · Độ tin cậy {synthesis.confidence}</p>
      <h1>Chân dung nhu cầu của gia đình bạn</h1>
      <p className={styles.profile}>{synthesis.profile}</p>
      <div className={styles.resultGrid}>
        {sections
          .filter(([, items]) => items.length > 0)
          .map(([title, items]) => (
            <section key={title}>
              <h2>{title}</h2>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
      </div>
      <p className={styles.disclaimer}>
        Đây là hồ sơ nhu cầu và trải nghiệm, không phải mặt bằng hay bản vẽ kỹ
        thuật.
      </p>
    </section>
  );
}
