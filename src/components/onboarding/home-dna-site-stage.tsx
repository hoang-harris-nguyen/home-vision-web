import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import { budgetChoices, floorChoices } from "@/i18n/locales/vi/home-dna";
import type { components } from "@/api/generated/schema";
import {
  type BudgetBand,
  type Floors,
  type HomeDnaAnswers,
  type SiteKnowledge,
  type SiteMode,
} from "./home-dna-model";
import styles from "./home-dna.module.css";
export type SiteSubstep =
  components["schemas"]["HomeDnaResumePositionDto"]["siteSubstep"];
type SiteStageProps = {
  answers: HomeDnaAnswers;
  substep: SiteSubstep;
  setAnswer: <K extends keyof HomeDnaAnswers>(
    key: K,
    value: HomeDnaAnswers[K],
  ) => void;
  errorField?: string;
  errorId: string;
};
function Choice({
  checked,
  description,
  label,
  name,
  onChange,
  value,
}: {
  checked: boolean;
  description?: string;
  label: string;
  name: string;
  onChange: () => void;
  value: string;
}) {
  return (
    <label className={styles.choice}>
      <input
        type="radio"
        aria-label={label}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
      />
      <span>
        <strong>{label}</strong>
        {description ? <small>{description}</small> : null}
      </span>
    </label>
  );
}
export function HomeDnaSiteStage({
  answers,
  substep,
  setAnswer,
  errorField,
  errorId,
}: SiteStageProps) {
  if (substep === "MODE") {
    return (
      <>
        <fieldset
          aria-describedby={errorField === "site-mode" ? errorId : undefined}
        >
          <legend>
            {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy001"]}
          </legend>
          <p className={styles.help}>
            {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy002"]}
          </p>
          <div className={styles.siteModeGrid}>
            <Choice
              name="site-mode"
              value="known"
              label={
                viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy003"]
              }
              description={
                viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy004"]
              }
              checked={answers.siteMode === "known"}
              onChange={() => {
                setAnswer("siteMode", "known" as SiteMode);
                setAnswer("broadArea", undefined);
              }}
            />
            <Choice
              name="site-mode"
              value="unknown"
              label={
                viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy005"]
              }
              description={
                viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy006"]
              }
              checked={answers.siteMode === "unknown"}
              onChange={() => {
                setAnswer("siteMode", "unknown" as SiteMode);
                setAnswer("siteDimensions", undefined);
                setAnswer("siteWidthM", undefined);
                setAnswer("siteDepthM", undefined);
              }}
            />
          </div>
        </fieldset>
        <div className={styles.siteNotice}>
          {answers.siteMode === "known"
            ? viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy007"]
            : answers.siteMode === "unknown"
              ? viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy008"]
              : viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy009"]}
        </div>
      </>
    );
  }
  const knownSite = answers.siteMode === "known";
  return (
    <>
      {knownSite ? (
        <fieldset
          aria-describedby={
            errorField === "site-dimensions-knowledge" ||
            errorField === "site-dimensions"
              ? errorId
              : undefined
          }
        >
          <legend>
            {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy010"]}
          </legend>
          <div className={styles.choiceGrid}>
            <Choice
              name="site-dimensions"
              value="known"
              label={
                viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy011"]
              }
              checked={answers.siteDimensions === "known"}
              onChange={() =>
                setAnswer("siteDimensions", "known" as SiteKnowledge)
              }
            />
            <Choice
              name="site-dimensions"
              value="unknown"
              label={
                viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy012"]
              }
              checked={answers.siteDimensions === "unknown"}
              onChange={() => {
                setAnswer("siteDimensions", "unknown" as SiteKnowledge);
                setAnswer("siteWidthM", undefined);
                setAnswer("siteDepthM", undefined);
              }}
            />
          </div>
          {answers.siteDimensions === "known" ? (
            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                <span>
                  {
                    viRuntimeCopy[
                      "components_onboarding_homeDnaSiteStage.copy013"
                    ]
                  }
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  value={answers.siteWidthM ?? ""}
                  onChange={(event) =>
                    setAnswer(
                      "siteWidthM",
                      event.target.value
                        ? Number(event.target.value)
                        : undefined,
                    )
                  }
                />
              </label>
              <label className={styles.field}>
                <span>
                  {
                    viRuntimeCopy[
                      "components_onboarding_homeDnaSiteStage.copy014"
                    ]
                  }
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  value={answers.siteDepthM ?? ""}
                  onChange={(event) =>
                    setAnswer(
                      "siteDepthM",
                      event.target.value
                        ? Number(event.target.value)
                        : undefined,
                    )
                  }
                />
              </label>
            </div>
          ) : null}
        </fieldset>
      ) : (
        <fieldset
          aria-describedby={errorField === "broad-area" ? errorId : undefined}
        >
          <legend>
            {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy015"]}
          </legend>
          <p className={styles.help}>
            {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy016"]}
          </p>
          <label className={styles.field}>
            <span>
              {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy017"]}
            </span>
            <select
              value={answers.broadArea ?? ""}
              onChange={(event) => setAnswer("broadArea", event.target.value)}
            >
              <option value="">
                {
                  viRuntimeCopy[
                    "components_onboarding_homeDnaSiteStage.copy018"
                  ]
                }
              </option>
              <option
                value={
                  viRuntimeCopy[
                    "components_onboarding_homeDnaSiteStage.copy019"
                  ]
                }
              >
                {
                  viRuntimeCopy[
                    "components_onboarding_homeDnaSiteStage.copy020"
                  ]
                }
              </option>
              <option value="TP.HCM">TP.HCM</option>
              <option
                value={
                  viRuntimeCopy[
                    "components_onboarding_homeDnaSiteStage.copy021"
                  ]
                }
              >
                {
                  viRuntimeCopy[
                    "components_onboarding_homeDnaSiteStage.copy022"
                  ]
                }
              </option>
            </select>
          </label>
        </fieldset>
      )}

      <fieldset
        className={styles.secondaryQuestion}
        aria-describedby={errorField === "site-scope" ? errorId : undefined}
      >
        <legend>
          {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy023"]}
        </legend>
        <div className={styles.fieldGrid}>
          <div>
            <p className={styles.help}>
              {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy024"]}
            </p>
            <div className={styles.choiceGridSingle}>
              {floorChoices.map((choice) => (
                <Choice
                  key={choice.value}
                  name="floors"
                  value={choice.value}
                  label={choice.label}
                  checked={answers.floors === choice.value}
                  onChange={() => setAnswer("floors", choice.value as Floors)}
                />
              ))}
            </div>
          </div>
          <div>
            <p className={styles.help}>
              {viRuntimeCopy["components_onboarding_homeDnaSiteStage.copy025"]}
            </p>
            <div className={styles.choiceGridSingle}>
              {budgetChoices.map((choice) => (
                <Choice
                  key={choice.value}
                  name="budget"
                  value={choice.value}
                  label={choice.label}
                  checked={answers.budgetBand === choice.value}
                  onChange={() =>
                    setAnswer("budgetBand", choice.value as BudgetBand)
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </fieldset>
    </>
  );
}
