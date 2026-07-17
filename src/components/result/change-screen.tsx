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
  const { state, dispatch } = useFlow3();
  const [selection, setSelection] = useState<
    "storage" | "living" | "bedroom" | "custom" | ""
  >("");
  const [custom, setCustom] = useState("");
  const preview = state.changePreview;
  const headingRef = useSurfaceFocus(preview?.id ?? "change-request");
  function submitPreview() {
    if (!selection || (selection === "custom" && !custom.trim())) return;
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
  if (preview) {
    const foundational = preview.scope === "FOUNDATIONAL";
    const v2Exists = state.versions.length > 1;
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
            {viRuntimeCopy["components_result_changeScreen.copy011"]}
            <strong>{preview.scope}</strong>
            {viRuntimeCopy["components_result_changeScreen.copy012"]}
            {preview.reasonCode}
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
          ) : v2Exists ? (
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
              onClick={() => dispatch({ type: "CREATE_VERSION" })}
            >
              {viRuntimeCopy["components_result_changeScreen.copy023"]}
            </button>
          )}
        </div>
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
          disabled={!selection || (selection === "custom" && !custom.trim())}
          type="button"
          onClick={submitPreview}
        >
          {viRuntimeCopy["components_result_changeScreen.copy032"]}
        </button>
      </div>
    </Flow3Shell>
  );
}
