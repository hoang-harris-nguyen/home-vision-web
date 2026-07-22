"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import { ConceptDiagram } from "./concept-diagram";
import { useFlow3 } from "./flow3-provider";
import { Flow3Shell } from "./flow3-shell";
import type { RecommendationView } from "./result-flow-model";
import styles from "./flow3.module.css";
import { useSurfaceFocus } from "./use-surface-focus";
const analysisSteps = [
  [
    viRuntimeCopy["components_result_resultScreen.copy001"],
    viRuntimeCopy["components_result_resultScreen.copy002"],
  ],
  [
    viRuntimeCopy["components_result_resultScreen.copy003"],
    viRuntimeCopy["components_result_resultScreen.copy004"],
  ],
  [
    viRuntimeCopy["components_result_resultScreen.copy005"],
    viRuntimeCopy["components_result_resultScreen.copy006"],
  ],
] as const;
function RecommendationCard({ item }: { item: RecommendationView }) {
  return (
    <article className={styles.recommendation}>
      <span className={styles.rank}>{item.rank}</span>
      <div>
        <h2>{item.title}</h2>
        <p>{item.rationale}</p>
        <div
          className={styles.referenceList}
          aria-label={viRuntimeCopy["components_result_resultScreen.copy007"]}
        >
          {item.inputRefs.map((reference) => (
            <span key={reference.id}>{reference.label}</span>
          ))}
        </div>
        <dl className={styles.anatomy}>
          <div>
            <dt>{viRuntimeCopy["components_result_resultScreen.copy008"]}</dt>
            <dd>{item.expectedBenefit}</dd>
          </div>
          <div>
            <dt>Trade-off</dt>
            <dd>{item.tradeOffs.join(" ")}</dd>
          </div>
          <div>
            <dt>Confidence · {item.confidence}</dt>
            <dd>{item.confidenceReason}</dd>
          </div>
          <div>
            <dt>{viRuntimeCopy["components_result_resultScreen.copy009"]}</dt>
            <dd>{item.professionalChecks.join(" · ")}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
export function AnalysisScreen({ projectId }: { projectId: string }) {
  const {
    state,
    hydrated,
    remoteStatus,
    analysisError,
    startAnalysis,
    refreshAnalysis,
  } = useFlow3();
  const { analysis } = state;
  const headingRef = useSurfaceFocus("analysis");
  const activeLabels = [
    viRuntimeCopy["components_result_resultScreen.copy010"],
    viRuntimeCopy["components_result_resultScreen.copy011"],
    viRuntimeCopy["components_result_resultScreen.copy012"],
  ];
  return (
    <Flow3Shell projectId={projectId} currentStage={0}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>
          {viRuntimeCopy["components_result_resultScreen.copy013"]}
        </p>
        <h1 ref={headingRef} tabIndex={-1}>
          {viRuntimeCopy["components_result_resultScreen.copy014"]}
        </h1>
        <p>{viRuntimeCopy["components_result_resultScreen.copy015"]}</p>
      </header>
      <ol className={styles.analysisList} aria-live="polite">
        {analysisSteps.map(([title, description], index) => {
          const complete =
            analysis.status === "SUCCEEDED" || index < analysis.currentStep;
          const active =
            analysis.status === "RUNNING" && index === analysis.currentStep;
          return (
            <li className={active ? styles.activeStep : undefined} key={title}>
              <span aria-hidden="true">{complete ? "✓" : index + 1}</span>
              <div>
                <strong>{title}</strong>
                <small>{description}</small>
              </div>
              <em>
                {complete
                  ? viRuntimeCopy["components_result_resultScreen.copy016"]
                  : active
                    ? viRuntimeCopy["components_result_resultScreen.copy017"] +
                      activeLabels[analysis.currentStep]
                    : viRuntimeCopy["components_result_resultScreen.copy018"]}
              </em>
            </li>
          );
        })}
      </ol>
      <p className={styles.notice}>
        {viRuntimeCopy["components_result_resultScreen.copy019"]}
      </p>
      {!hydrated && remoteStatus === "loading" ? (
        <p className={styles.statusNotice} role="status">
          {viRuntimeCopy["components_result_resultScreen.copy042"]}
        </p>
      ) : null}
      {analysisError ? (
        <div className={styles.errorNotice} role="alert">
          <strong>{viRuntimeCopy["components_result_resultScreen.copy043"]}</strong>
          <p>{analysisError.message}</p>
          {analysisError.requestId ? (
            <small>
              {viRuntimeCopy["components_result_resultScreen.copy044"]}
              {analysisError.requestId}
            </small>
          ) : null}
        </div>
      ) : null}
      <div className={styles.actions}>
        {analysis.status === "FAILED" ? (
          analysisError?.retryable ? (
            <button
              className={styles.primary}
              disabled={remoteStatus === "loading"}
              onClick={() => void startAnalysis()}
            >
              {remoteStatus === "loading"
                ? viRuntimeCopy["components_result_resultScreen.copy045"]
                : viRuntimeCopy["components_result_resultScreen.copy046"]}
            </button>
          ) : (
            <Link
              className={styles.primary}
              href={`/projects/${projectId}/home-dna`}
            >
              {viRuntimeCopy["components_result_resultScreen.copy050"]}
            </Link>
          )
        ) : analysis.status === "PENDING" && analysis.jobId ? (
          <button
            className={styles.primary}
            disabled={remoteStatus === "loading"}
            onClick={() => void refreshAnalysis()}
          >
            {remoteStatus === "loading"
              ? viRuntimeCopy["components_result_resultScreen.copy047"]
              : viRuntimeCopy["components_result_resultScreen.copy048"]}
          </button>
        ) : analysis.status === "PENDING" ? (
          <button
            className={styles.primary}
            disabled={remoteStatus === "loading" || !hydrated}
            onClick={() => void startAnalysis()}
          >
            {remoteStatus === "loading"
              ? viRuntimeCopy["components_result_resultScreen.copy049"]
              : viRuntimeCopy["components_result_resultScreen.copy020"]}
          </button>
        ) : analysis.status === "RUNNING" ? (
          <button
            className={styles.primary}
            disabled={remoteStatus === "loading"}
            onClick={() => void refreshAnalysis()}
          >
            {remoteStatus === "loading"
              ? viRuntimeCopy["components_result_resultScreen.copy047"]
              : viRuntimeCopy["components_result_resultScreen.copy048"]}
          </button>
        ) : (
          <Link
            className={styles.primary}
            href={`/projects/${projectId}/results`}
          >
            {viRuntimeCopy["components_result_resultScreen.copy023"]}
          </Link>
        )}
      </div>
    </Flow3Shell>
  );
}
export function ResultScreen({ projectId }: { projectId: string }) {
  const {
    state,
    decisionError,
    decisionStatus,
    recordAha,
    confirmOverall,
  } = useFlow3();
  const { result } = state;
  const conflict =
    result.insight.kind === "CONFLICT" ? result.insight.conflict : null;
  const headingRef = useSurfaceFocus("result");
  return (
    <Flow3Shell projectId={projectId} currentStage={1}>
      <header className={styles.intro}>
        <span className={styles.boundaryTag}>Concept-only</span>
        <p className={styles.eyebrow}>Light Result · V1</p>
        <h1 ref={headingRef} tabIndex={-1}>
          {viRuntimeCopy["components_result_resultScreen.copy024"]}
        </h1>
        <p>{viRuntimeCopy["components_result_resultScreen.copy025"]}</p>
      </header>
      {conflict ? (
        <article className={styles.conflict}>
          <p className={styles.eyebrow}>
            {viRuntimeCopy["components_result_resultScreen.copy026"]}
          </p>
          <h2>{conflict.title}</h2>
          <p>{conflict.explanation}</p>
          <div className={styles.referenceList}>
            {conflict.inputRefs.map((reference) => (
              <span key={reference.id}>{reference.label}</span>
            ))}
          </div>
          <div className={styles.paths}>
            {conflict.paths.map((path) => (
              <section key={path.title}>
                <h3>{path.title}</h3>
                <p>{path.benefit}</p>
                <small>
                  {viRuntimeCopy["components_result_resultScreen.copy027"]}
                  {path.costOrTradeOff}
                </small>
              </section>
            ))}
          </div>
        </article>
      ) : (
        <article className={styles.conflict}>
          <h2>{viRuntimeCopy["components_result_resultScreen.copy028"]}</h2>
          <p>
            {result.insight.kind === "HIGHEST_IMPACT_UNKNOWN"
              ? result.insight.unknown
              : null}
          </p>
        </article>
      )}
      <section aria-labelledby="recommendations-title">
        <p className={styles.eyebrow}>
          {viRuntimeCopy["components_result_resultScreen.copy029"]}
        </p>
        <h2 id="recommendations-title" className={styles.sectionTitle}>
          {viRuntimeCopy["components_result_resultScreen.copy030"]}
        </h2>
        <div className={styles.recommendationList}>
          {result.recommendations.map((item) => (
            <RecommendationCard item={item} key={item.id} />
          ))}
        </div>
      </section>
      <fieldset
        className={styles.choiceGroup}
        disabled={decisionStatus === "loading" || state.aha !== null}
      >
        <legend>
          {viRuntimeCopy["components_result_resultScreen.copy031"]}
        </legend>
        <label>
          <input
            type="radio"
            name="aha"
            checked={state.aha === "YES_NEW_DECISION"}
            onChange={() => void recordAha("YES_NEW_DECISION")}
          />
          {viRuntimeCopy["components_result_resultScreen.copy032"]}
        </label>
        <label>
          <input
            type="radio"
            name="aha"
            checked={state.aha === "NO_NEW_VALUE"}
            onChange={() => void recordAha("NO_NEW_VALUE")}
          />
          {viRuntimeCopy["components_result_resultScreen.copy033"]}
        </label>
      </fieldset>
      {decisionStatus === "loading" ? (
        <p className={styles.statusNotice} role="status">
          {viRuntimeCopy["components_result_resultScreen.copy051"]}
        </p>
      ) : null}
      {decisionError ? (
        <div className={styles.errorNotice} role="alert">
          <strong>{viRuntimeCopy["components_result_resultScreen.copy052"]}</strong>
          <p>{decisionError.message}</p>
          {decisionError.requestId ? (
            <small>
              {viRuntimeCopy["components_result_resultScreen.copy053"]}
              {decisionError.requestId}
            </small>
          ) : null}
        </div>
      ) : null}
      <ConceptDiagram diagram={result.diagram} />
      <section className={styles.overall} aria-labelledby="overall-title">
        <p className={styles.eyebrow}>
          {viRuntimeCopy["components_result_resultScreen.copy034"]}
        </p>
        <h2 id="overall-title">
          {viRuntimeCopy["components_result_resultScreen.copy035"]}
        </h2>
        <p>{viRuntimeCopy["components_result_resultScreen.copy036"]}</p>
        <fieldset
          className={styles.choiceGroup}
          disabled={
            decisionStatus === "loading" ||
            state.aha === null ||
            state.overall !== null
          }
        >
          <legend>
            {viRuntimeCopy["components_result_resultScreen.copy037"]}
          </legend>
          <label>
            <input
              type="radio"
              name="overall"
              checked={state.overall === "CONFIRMED"}
              onChange={() => void confirmOverall("CONFIRMED")}
            />
            {viRuntimeCopy["components_result_resultScreen.copy038"]}
          </label>
          <label>
            <input
              type="radio"
              name="overall"
              checked={state.overall === "PAUSED"}
              onChange={() => void confirmOverall("PAUSED")}
            />
            {viRuntimeCopy["components_result_resultScreen.copy039"]}
          </label>
        </fieldset>
        <div className={styles.actions}>
          <Link
            className={styles.secondary}
            href={`/projects/${projectId}/home-dna`}
          >
            {viRuntimeCopy["components_result_resultScreen.copy040"]}
          </Link>
          {state.overall ? (
            <Link
              className={styles.primary}
              href="/projects"
            >
              {viRuntimeCopy["components_result_resultScreen.copy055"]}
            </Link>
          ) : null}
        </div>
        {state.overall === "CONFIRMED" ? (
          <p className={styles.statusNotice} role="status">
            {viRuntimeCopy["components_result_resultScreen.copy054"]}
          </p>
        ) : state.overall === "PAUSED" ? (
          <p className={styles.statusNotice} role="status">
            {viRuntimeCopy["components_result_resultScreen.copy056"]}
          </p>
        ) : null}
      </section>
    </Flow3Shell>
  );
}
