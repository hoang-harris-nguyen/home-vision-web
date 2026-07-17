import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import {
  priorityChoices,
  priorityStatusChoices,
} from "@/i18n/locales/vi/home-dna";
import {
  priorityLabels,
  type HomeDnaAnswers,
  type PriorityStatus,
  type PrioritySubstep,
} from "./home-dna-model";
import styles from "./home-dna.module.css";
type PriorityStageProps = {
  answers: HomeDnaAnswers;
  substep: PrioritySubstep;
  setAnswer: <K extends keyof HomeDnaAnswers>(
    key: K,
    value: HomeDnaAnswers[K],
  ) => void;
  errorField?: string;
  errorId: string;
};
function toggle<T>(values: T[], value: T) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}
export function HomeDnaPriorityStage({
  answers,
  substep,
  setAnswer,
  errorField,
  errorId,
}: PriorityStageProps) {
  const candidates = answers.priorities ?? [];
  const topPriorities = answers.topPriorities ?? [];
  if (substep === "SELECT") {
    return (
      <fieldset
        aria-describedby={
          errorField === "candidate-priorities" ? errorId : undefined
        }
      >
        <legend>
          {viRuntimeCopy["components_onboarding_homeDnaPriorityStage.copy001"]}
        </legend>
        <p className={styles.help}>
          {viRuntimeCopy["components_onboarding_homeDnaPriorityStage.copy002"]}
        </p>
        <div className={styles.choiceGrid}>
          {priorityChoices.map((choice) => {
            const checked = candidates.includes(choice.value);
            return (
              <label className={styles.choice} key={choice.value}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!checked && candidates.length >= 5}
                  onChange={() => {
                    const nextCandidates = toggle(candidates, choice.value);
                    setAnswer("priorities", nextCandidates);
                    if (!nextCandidates.includes(choice.value)) {
                      setAnswer(
                        "topPriorities",
                        topPriorities.filter(
                          (priority) => priority !== choice.value,
                        ),
                      );
                      const nextStatus = { ...answers.priorityStatus };
                      delete nextStatus[choice.value];
                      setAnswer("priorityStatus", nextStatus);
                    }
                  }}
                />
                <span>
                  <strong>{choice.label}</strong>
                </span>
              </label>
            );
          })}
        </div>
        <p className={styles.selectionCount} aria-live="polite">
          {candidates.length}
          {viRuntimeCopy["components_onboarding_homeDnaPriorityStage.copy003"]}
        </p>
      </fieldset>
    );
  }
  return (
    <fieldset
      aria-describedby={
        errorField === "top-priorities" || errorField === "priority-status"
          ? errorId
          : undefined
      }
    >
      <legend>
        {viRuntimeCopy["components_onboarding_homeDnaPriorityStage.copy004"]}
      </legend>
      <p className={styles.help}>
        {viRuntimeCopy["components_onboarding_homeDnaPriorityStage.copy005"]}
      </p>
      <div className={styles.priorityList}>
        {candidates.map((priority) => {
          const rank = topPriorities.indexOf(priority);
          const isTop = rank >= 0;
          return (
            <div className={styles.priorityRow} key={priority}>
              <strong>{priorityLabels[priority]}</strong>
              <button
                className={isTop ? styles.rankSelected : styles.rankButton}
                type="button"
                disabled={!isTop && topPriorities.length >= 3}
                aria-label={
                  isTop
                    ? viRuntimeCopy[
                        "components_onboarding_homeDnaPriorityStage.copy006"
                      ] +
                      priorityLabels[priority] +
                      viRuntimeCopy[
                        "components_onboarding_homeDnaPriorityStage.copy007"
                      ]
                    : viRuntimeCopy[
                        "components_onboarding_homeDnaPriorityStage.copy008"
                      ] +
                      priorityLabels[priority] +
                      viRuntimeCopy[
                        "components_onboarding_homeDnaPriorityStage.copy009"
                      ]
                }
                onClick={() =>
                  setAnswer(
                    "topPriorities",
                    isTop
                      ? topPriorities.filter((item) => item !== priority)
                      : [...topPriorities, priority],
                  )
                }
              >
                {isTop
                  ? `Top ${rank + 1}`
                  : viRuntimeCopy[
                      "components_onboarding_homeDnaPriorityStage.copy010"
                    ]}
              </button>
              <label className={styles.statusField}>
                <span>
                  {
                    viRuntimeCopy[
                      "components_onboarding_homeDnaPriorityStage.copy011"
                    ]
                  }
                  {priorityLabels[priority]}
                </span>
                <select
                  aria-label={
                    viRuntimeCopy[
                      "components_onboarding_homeDnaPriorityStage.copy012"
                    ] + priorityLabels[priority]
                  }
                  value={answers.priorityStatus?.[priority] ?? ""}
                  onChange={(event) =>
                    setAnswer("priorityStatus", {
                      ...answers.priorityStatus,
                      [priority]: event.target.value as PriorityStatus,
                    })
                  }
                >
                  <option value="">
                    {
                      viRuntimeCopy[
                        "components_onboarding_homeDnaPriorityStage.copy013"
                      ]
                    }
                  </option>
                  {priorityStatusChoices.map((choice) => (
                    <option key={choice.value} value={choice.value}>
                      {choice.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          );
        })}
      </div>
      <p className={styles.selectionCount} aria-live="polite">
        {topPriorities.length}/3 top priorities
      </p>
      {topPriorities.length === 3 ? (
        <p className={styles.reflection} role="status">
          Home DNA snapshot:{" "}
          {topPriorities.map((item) => priorityLabels[item]).join(" · ")}.
        </p>
      ) : null}
    </fieldset>
  );
}
