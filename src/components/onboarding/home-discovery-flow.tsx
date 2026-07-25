"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { components } from "@/api/generated/schema";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import { homeDiscoveryCopy as copy } from "@/i18n/locales/vi/home-discovery";
import styles from "./home-discovery.module.css";

type Discovery = components["schemas"]["HomeDiscoveryDto"];
type Question = components["schemas"]["HomeDiscoveryQuestionDto"];
type Client = Pick<
  ReturnType<typeof createApiClient>,
  | "saveProjectHomeDiscoveryAnswer"
  | "advanceProjectHomeDiscovery"
  | "confirmProjectDiscovery"
>;
type FlowState =
  | "IDLE"
  | "SAVING"
  | "THINKING"
  | "CONFIRMING"
  | "ERROR"
  | "CONFLICT";

export function HomeDiscoveryFlow({
  projectId,
  projectName,
  initialIntake,
  client,
  onNavigate = (href) => window.location.assign(href),
}: {
  projectId: string;
  projectName: string;
  initialIntake: components["schemas"]["HomeDnaDraftStateDto"];
  client: Client;
  onNavigate?: (href: string) => void;
}) {
  const [discovery, setDiscovery] = useState(initialIntake.discovery);
  const [version, setVersion] = useState(initialIntake.optimisticVersion);
  const [questionId, setQuestionId] = useState(
    () => firstUnanswered(initialIntake.discovery)?.id ?? null,
  );
  const [selection, setSelection] = useState<string[]>([]);
  const [otherText, setOtherText] = useState("");
  const [state, setState] = useState<FlowState>("IDLE");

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
        ? copy.foundation
        : layer === 2
          ? copy.deepen
          : copy.validate,
    status:
      discovery.status === "COMPLETED" || layer < discovery.currentLayer
        ? ("complete" as const)
        : layer === discovery.currentLayer
          ? ("current" as const)
          : ("upcoming" as const),
    detail:
      layer === 1
        ? copy.foundationDetail
        : layer === 2
          ? copy.deepenDetail
          : copy.validateDetail,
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

  async function continueToAnalysis() {
    setState("CONFIRMING");
    try {
      await client.confirmProjectDiscovery(projectId, {
        expectedVersion: version,
      });
      onNavigate(`/projects/${projectId}/analysis`);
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
      projectBackLabel={copy.backToProject}
      continueLater={<Link href={`/projects/${projectId}`}>{copy.continueLater}</Link>}
      stageLabel={copy.stageLabel}
      stages={stages}
      reflectionLabel={copy.progressLabel}
      reflection={
        <div className={styles.reflection}>
          <strong>{copy.layerProgress(discovery.currentLayer)}</strong>
          <p>{copy.answeredProgress(completedCount, layerQuestions.length)}</p>
          <p>{copy.privacyNote}</p>
        </div>
      }
      boundary={<ConceptBoundary />}
      saveStatus={
        state === "SAVING"
          ? copy.saving
          : state === "THINKING"
            ? copy.thinking
            : state === "CONFIRMING"
              ? copy.confirming
            : copy.saved
      }
      lang="vi"
    >
      <div className={styles.flow}>
        {discovery.status === "COMPLETED" && discovery.synthesis ? (
          <DiscoveryResult
            synthesis={discovery.synthesis}
            state={state}
            onContinue={continueToAnalysis}
          />
        ) : state === "THINKING" ? (
          <Thinking layer={discovery.currentLayer} />
        ) : question ? (
          <>
            <header className={styles.header}>
              <p className={styles.eyebrow}>
                {copy.questionProgress(
                  discovery.currentLayer,
                  currentIndex + 1,
                  layerQuestions.length,
                )}
              </p>
              <h1>{question.prompt}</h1>
              <p>{question.purpose}</p>
            </header>
            <fieldset className={styles.choices}>
              <legend className={styles.visuallyHidden}>
                {copy.answerLegend}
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
                <span>{copy.otherLabel}</span>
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
                {copy.selectionHint(question.maxSelections)}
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
                {state === "SAVING" ? copy.saving : copy.continue}
              </button>
              {currentIndex > 0 ? (
                <button
                  className={styles.secondary}
                  type="button"
                  onClick={() => openQuestion(layerQuestions[currentIndex - 1])}
                >
                  {copy.back}
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <section className={styles.layerComplete}>
            <p className={styles.eyebrow}>
              {copy.layerComplete(discovery.currentLayer)}
            </p>
            <h1>
              {discovery.currentLayer < 3
                ? copy.nextLayerReady
                : copy.synthesisReady}
            </h1>
            <p>
              {copy.advanceExplanation}
            </p>
            <button className={styles.primary} type="button" onClick={advanceLayer}>
              {discovery.currentLayer < 3
                ? copy.openLayer(discovery.currentLayer + 1)
                : copy.synthesize}
            </button>
            <button
              className={styles.secondary}
              type="button"
              onClick={() => openQuestion(layerQuestions.at(-1)!)}
            >
              {copy.reviewAnswers}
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
  state: FlowState;
}) {
  if (state === "CONFLICT") {
    return (
      <p className={styles.error} role="alert">
        {copy.conflict}
      </p>
    );
  }
  if (state === "ERROR") {
    return (
      <p className={styles.error} role="alert">
        {copy.saveError}
      </p>
    );
  }
  return null;
}

function Thinking({ layer }: { layer: number }) {
  return (
    <section className={styles.thinking} aria-live="polite" role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <p className={styles.eyebrow}>{copy.thinkingLabel}</p>
      <h1>
        {layer < 3
          ? copy.preparingQuestions
          : copy.preparingSynthesis}
      </h1>
      <p>
        {copy.thinkingDetail}
      </p>
    </section>
  );
}

function DiscoveryResult({
  synthesis,
  state,
  onContinue,
}: {
  synthesis: components["schemas"]["HomeDiscoverySynthesisDto"];
  state: FlowState;
  onContinue: () => void;
}) {
  const sections = [
    [copy.meaningfulMoments, synthesis.meaningfulMoments],
    [copy.coreNeeds, synthesis.coreNeeds],
    [copy.priorities, synthesis.priorities],
    [copy.tensions, synthesis.tensions],
    [copy.designPrinciples, synthesis.designPrinciples],
    [copy.experienceDirections, synthesis.experienceDirections],
    [copy.openQuestions, synthesis.openQuestions],
  ] as const;
  return (
    <section className={styles.result}>
      <p className={styles.eyebrow}>
        {copy.resultEyebrow(synthesis.confidence)}
      </p>
      <h1>{copy.resultTitle}</h1>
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
        {copy.disclaimer}
      </p>
      <button
        className={styles.primary}
        disabled={state === "CONFIRMING"}
        type="button"
        onClick={onContinue}
      >
        {state === "CONFIRMING" ? copy.confirming : copy.continueToAnalysis}
      </button>
      <StatusMessage state={state} />
    </section>
  );
}
