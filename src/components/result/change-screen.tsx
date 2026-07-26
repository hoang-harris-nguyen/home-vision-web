"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import Link from "next/link";
import { useState } from "react";
import { Flow3Shell } from "./flow3-shell";
import { useFlow3 } from "./flow3-provider";
import { classifyChange } from "./result-flow-model";
import styles from "./flow3.module.css";
import { useSurfaceFocus } from "./use-surface-focus";
const presets = [
  [
    "storage",
    viRuntimeCopy["components_result_changeScreen.copy001"],
    viRuntimeCopy["components_result_changeScreen.copy002"],
    viRuntimeCopy["components_result_changeScreen.copy003"],
  ],
  [
    "living",
    viRuntimeCopy["components_result_changeScreen.copy004"],
    viRuntimeCopy["components_result_changeScreen.copy005"],
    viRuntimeCopy["components_result_changeScreen.copy006"],
  ],
  [
    "bedroom",
    viRuntimeCopy["components_result_changeScreen.copy007"],
    viRuntimeCopy["components_result_changeScreen.copy008"],
    viRuntimeCopy["components_result_changeScreen.copy009"],
  ],
] as const;
export function ChangeScreen({ projectId }: { projectId: string }) {
  const {
    state,
    dispatch,
    remote,
    changeError,
    changeStatus,
    previewChange,
    confirmChange,
    refreshAnalysis,
  } = useFlow3();
  const [selection, setSelection] = useState<
    "storage" | "living" | "bedroom" | "custom" | ""
  >("");
  const [custom, setCustom] = useState("");
  const preview = state.changePreview;
  const headingRef = useSurfaceFocus(preview?.id ?? "change-request");
  function submitPreview() {
    if (!selection || (selection === "custom" && !custom.trim())) return;
    const request =
      selection === "custom"
        ? custom.trim()
        : presets.find(([value]) => value === selection)?.[2];
    if (!request) return;
    if (remote) {
      void previewChange(request);
      return;
    }
    dispatch({
      type: "PREVIEW_CHANGE",
      preview: classifyChange(
        selection,
        custom,
        projectId,
        state.currentProjectVersionId,
      ),
    });
  }
  if (state.stage === "VERSION_GENERATING") {
    return (
      <Flow3Shell projectId={projectId} currentStage={3}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            {viRuntimeCopy["components_result_changeScreen.copy033"]}
          </p>
          <h1>{viRuntimeCopy["components_result_changeScreen.copy034"]}</h1>
          <p>{viRuntimeCopy["components_result_changeScreen.copy035"]}</p>
        </header>
        <div
          className={styles.notice}
          role="status"
          aria-label={viRuntimeCopy["components_result_changeScreen.copy036"]}
        >
          {viRuntimeCopy["components_result_changeScreen.copy037"]}
        </div>
        <div className={styles.actions}>
          <button
            className={styles.secondary}
            type="button"
            disabled={changeStatus === "loading"}
            onClick={() => void refreshAnalysis()}
          >
            {viRuntimeCopy["components_result_changeScreen.copy038"]}
          </button>
        </div>
      </Flow3Shell>
    );
  }
  if (state.stage === "VERSION_READY" && !preview) {
    return (
      <Flow3Shell projectId={projectId} currentStage={3}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            {viRuntimeCopy["components_result_changeScreen.copy039"]}
          </p>
          <h1>{viRuntimeCopy["components_result_changeScreen.copy040"]}</h1>
          <p>{viRuntimeCopy["components_result_changeScreen.copy041"]}</p>
        </header>
        <div className={styles.actions}>
          <Link
            className={styles.primary}
            href={`/projects/${projectId}/versions`}
          >
            {viRuntimeCopy["components_result_changeScreen.copy022"]}
          </Link>
        </div>
      </Flow3Shell>
    );
  }
  if (preview) {
    const foundational = preview.scope === "FOUNDATIONAL";
    const v2Exists = state.versions.length > 1;
    const scopeLabel =
      preview.scope === "SMALL"
        ? viRuntimeCopy["components_result_changeScreen.copy001"]
        : preview.scope === "MEDIUM"
          ? viRuntimeCopy["components_result_changeScreen.copy004"]
          : viRuntimeCopy["components_result_changeScreen.copy007"];
    return (
      <Flow3Shell projectId={projectId} currentStage={3}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            {viRuntimeCopy["components_result_changeScreen.copy010"]}
          </p>
          <h1 ref={headingRef} tabIndex={-1}>
            {preview.changed[0]}
          </h1>
          <p>
            <strong>{scopeLabel}</strong>
          </p>
        </header>
        <div className={styles.impactGrid}>
          <section>
            <h2>{viRuntimeCopy["components_result_changeScreen.copy013"]}</h2>
            <ul>
              {preview.changed.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{viRuntimeCopy["components_result_changeScreen.copy014"]}</h2>
            <ul>
              {preview.retained.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>{viRuntimeCopy["components_result_changeScreen.copy015"]}</h2>
            <ul>
              {[...preview.impacts, ...preview.uncertainties].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
        {foundational ? (
          <div className={styles.foundational}>
            <strong>
              {viRuntimeCopy["components_result_changeScreen.copy016"]}
            </strong>
            <p>
              {viRuntimeCopy["components_result_changeScreen.copy017"]}
              {preview.rebriefGroups.join(", ")}
              {viRuntimeCopy["components_result_changeScreen.copy018"]}
            </p>
          </div>
        ) : (
          <p className={styles.notice}>
            {viRuntimeCopy["components_result_changeScreen.copy019"]}
          </p>
        )}
        <div className={styles.actions}>
          <button
            className={styles.secondary}
            type="button"
            onClick={() => dispatch({ type: "CLEAR_CHANGE" })}
          >
            {viRuntimeCopy["components_result_changeScreen.copy020"]}
          </button>
          {foundational ? (
            <Link
              className={styles.primary}
              href={`/projects/${projectId}/home-dna?reopen=family,priorities,site`}
            >
              {viRuntimeCopy["components_result_changeScreen.copy021"]}
            </Link>
          ) : !remote && v2Exists ? (
            <Link
              className={styles.primary}
              href={`/projects/${projectId}/versions`}
            >
              {viRuntimeCopy["components_result_changeScreen.copy022"]}
            </Link>
          ) : (
            <button
              className={styles.primary}
              type="button"
              disabled={changeStatus === "loading"}
              onClick={() =>
                remote
                  ? void confirmChange()
                  : dispatch({ type: "CREATE_VERSION" })
              }
            >
              {viRuntimeCopy["components_result_changeScreen.copy023"]}
            </button>
          )}
        </div>
        {changeError ? <p role="alert">{changeError.message}</p> : null}
      </Flow3Shell>
    );
  }
  return (
    <Flow3Shell projectId={projectId} currentStage={3}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>
          {viRuntimeCopy["components_result_changeScreen.copy024"]}
        </p>
        <h1 ref={headingRef} tabIndex={-1}>
          {viRuntimeCopy["components_result_changeScreen.copy025"]}
        </h1>
        <p>{viRuntimeCopy["components_result_changeScreen.copy026"]}</p>
      </header>
      <fieldset className={styles.changeChoices}>
        <legend>
          {viRuntimeCopy["components_result_changeScreen.copy027"]}
        </legend>
        {presets.map(([value, scope, title, description]) => (
          <label key={value}>
            <input
              type="radio"
              name="change"
              value={value}
              checked={selection === value}
              onChange={() => setSelection(value)}
            />
            <span>
              <small>{scope}</small>
              <strong>{title}</strong>
              <em>{description}</em>
            </span>
          </label>
        ))}
        <label>
          <input
            type="radio"
            name="change"
            value="custom"
            checked={selection === "custom"}
            onChange={() => setSelection("custom")}
          />
          <span>
            <small>
              {viRuntimeCopy["components_result_changeScreen.copy028"]}
            </small>
            <strong>
              {viRuntimeCopy["components_result_changeScreen.copy029"]}
            </strong>
            <em>{viRuntimeCopy["components_result_changeScreen.copy030"]}</em>
          </span>
        </label>
      </fieldset>
      {selection === "custom" ? (
        <div className={styles.textField}>
          <label htmlFor="custom-change">
            {viRuntimeCopy["components_result_changeScreen.copy031"]}
          </label>
          <textarea
            id="custom-change"
            value={custom}
            maxLength={500}
            onChange={(event) => setCustom(event.target.value)}
          />
        </div>
      ) : null}
      <div className={styles.actions}>
        <button
          className={styles.primary}
          disabled={
            changeStatus === "loading" ||
            !selection ||
            (selection === "custom" && !custom.trim())
          }
          type="button"
          onClick={submitPreview}
        >
          {viRuntimeCopy["components_result_changeScreen.copy032"]}
        </button>
      </div>
      {changeError ? <p role="alert">{changeError.message}</p> : null}
    </Flow3Shell>
  );
}
