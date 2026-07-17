import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import styles from "./home-dna.module.css";
import {
  decisionMakerChoices,
  householdChoices,
  routineChoices,
  spaceNeedChoices,
  type Choice,
} from "@/i18n/locales/vi/home-dna";
import type {
  HomeDnaAnswers,
  HomeDnaStage,
  Routine,
  SpaceNeed,
} from "./home-dna-model";
type StageFieldsProps = {
  stage: HomeDnaStage;
  answers: HomeDnaAnswers;
  setAnswer: <K extends keyof HomeDnaAnswers>(
    key: K,
    value: HomeDnaAnswers[K],
  ) => void;
  errorField?: string;
  errorId: string;
};
function RadioChoices<T extends string>({
  name,
  value,
  choices,
  onChange,
}: {
  name: string;
  value?: T;
  choices: Choice<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div className={styles.choiceGrid}>
      {choices.map((choice) => (
        <label className={styles.choice} key={choice.value}>
          <input
            type="radio"
            name={name}
            value={choice.value}
            aria-label={choice.label}
            checked={value === choice.value}
            onChange={() => onChange(choice.value)}
          />
          <span>
            <strong>{choice.label}</strong>
            {choice.description ? <small>{choice.description}</small> : null}
          </span>
        </label>
      ))}
    </div>
  );
}
function CheckboxChoices<T extends string>({
  values,
  choices,
  onToggle,
  limit,
}: {
  values: T[];
  choices: Choice<T>[];
  onToggle: (value: T) => void;
  limit?: number;
}) {
  return (
    <div className={styles.choiceGrid}>
      {choices.map((choice) => {
        const checked = values.includes(choice.value);
        const disabled =
          !checked && limit !== undefined && values.length >= limit;
        return (
          <label className={styles.choice} key={choice.value}>
            <input
              type="checkbox"
              value={choice.value}
              aria-label={choice.label}
              checked={checked}
              disabled={disabled}
              onChange={() => onToggle(choice.value)}
            />
            <span>
              <strong>{choice.label}</strong>
              {choice.description ? <small>{choice.description}</small> : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}
function toggleValue<T extends string>(values: T[], value: T) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}
export function HomeDnaStageFields({
  stage,
  answers,
  setAnswer,
  errorField,
  errorId,
}: StageFieldsProps) {
  const describedBy = (field: string) =>
    errorField === field ? errorId : undefined;
  if (stage === "family") {
    return (
      <>
        <fieldset aria-describedby={describedBy("household-size")}>
          <legend>
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy001"]}
          </legend>
          <p className={styles.help}>
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy002"]}
          </p>
          <RadioChoices
            name="household-size"
            value={answers.householdSize}
            choices={householdChoices}
            onChange={(value) => setAnswer("householdSize", value)}
          />
        </fieldset>
        <fieldset className={styles.secondaryQuestion}>
          <legend>
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy003"]}
          </legend>
          <p className={styles.help}>
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy004"]}
          </p>
          <CheckboxChoices
            values={answers.spaceNeeds ?? []}
            choices={spaceNeedChoices}
            onToggle={(value: SpaceNeed) => {
              const current = answers.spaceNeeds ?? [];
              const next =
                value === "none"
                  ? current.includes("none")
                    ? []
                    : ["none" as const]
                  : toggleValue(
                      current.filter((need) => need !== "none"),
                      value,
                    );
              setAnswer("spaceNeeds", next);
            }}
          />
        </fieldset>
        <fieldset className={styles.secondaryQuestion}>
          <legend>
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy005"]}
          </legend>
          <p className={styles.help}>
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy006"]}
          </p>
          <CheckboxChoices
            values={answers.decisionMakers ?? []}
            choices={decisionMakerChoices}
            onToggle={(value) =>
              setAnswer(
                "decisionMakers",
                toggleValue(answers.decisionMakers ?? [], value),
              )
            }
          />
        </fieldset>
        {answers.householdSize ? (
          <p className={styles.reflection} role="status">
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy007"]}
            {householdChoices
              .find((choice) => choice.value === answers.householdSize)
              ?.label.toLocaleLowerCase("vi")}
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy008"]}
          </p>
        ) : null}
      </>
    );
  }
  if (stage === "lifestyle") {
    return (
      <fieldset aria-describedby={describedBy("routines")}>
        <legend>
          {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy009"]}
        </legend>
        <p className={styles.help}>
          {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy010"]}
        </p>
        <CheckboxChoices
          values={answers.routines ?? []}
          choices={routineChoices}
          limit={5}
          onToggle={(value: Routine) =>
            setAnswer("routines", toggleValue(answers.routines ?? [], value))
          }
        />
        <p className={styles.selectionCount} aria-live="polite">
          {answers.routines?.length ?? 0}
          {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy011"]}
        </p>
        {answers.routines?.length ? (
          <p className={styles.reflection} role="status">
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy012"]}
            {answers.routines.length}
            {viRuntimeCopy["components_onboarding_homeDnaStageFields.copy013"]}
          </p>
        ) : null}
      </fieldset>
    );
  }
  return null;
}
