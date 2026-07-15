import { priorityChoices, priorityStatusChoices } from "./home-dna-content";
import {
  priorityLabels,
  type HomeDnaAnswers,
  type Priority,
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
        <legend>Chọn từ 3 đến 5 điều gia đình muốn cân nhắc.</legend>
        <p className={styles.help}>Đây chưa phải thứ tự cuối cùng.</p>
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
                        topPriorities.filter((priority) => priority !== choice.value),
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
          {candidates.length}/5 đã chọn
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
      <legend>Top 3 và mức linh hoạt</legend>
      <p className={styles.help}>
        “Phải giữ” khác với “ưu tiên”. “Chưa chắc” cũng là một câu trả lời hợp lệ.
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
                    ? `Bỏ ${priorityLabels[priority]} khỏi Top 3`
                    : `Chọn ${priorityLabels[priority]} vào Top 3`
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
                {isTop ? `Top ${rank + 1}` : "Chọn Top 3"}
              </button>
              <label className={styles.statusField}>
                <span>Mức linh hoạt của {priorityLabels[priority]}</span>
                <select
                  aria-label={`Mức linh hoạt của ${priorityLabels[priority]}`}
                  value={answers.priorityStatus?.[priority] ?? ""}
                  onChange={(event) =>
                    setAnswer("priorityStatus", {
                      ...answers.priorityStatus,
                      [priority]: event.target.value as PriorityStatus,
                    })
                  }
                >
                  <option value="">Chọn mức</option>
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
          Home DNA snapshot: {topPriorities.map((item) => priorityLabels[item]).join(" · ")}.
        </p>
      ) : null}
    </fieldset>
  );
}
