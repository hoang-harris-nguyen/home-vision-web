import styles from "./home-dna.module.css";
import {
  budgetChoices,
  decisionMakerChoices,
  floorChoices,
  householdChoices,
  priorityChoices,
  routineChoices,
  type Choice,
} from "./home-dna-content";
import type {
  HomeDnaAnswers,
  HomeDnaStage,
  Priority,
  Routine,
} from "./home-dna-model";

type StageFieldsProps = {
  stage: HomeDnaStage;
  answers: HomeDnaAnswers;
  setAnswer: <K extends keyof HomeDnaAnswers>(
    key: K,
    value: HomeDnaAnswers[K],
  ) => void;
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
        const disabled = !checked && limit !== undefined && values.length >= limit;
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
}: StageFieldsProps) {
  if (stage === "family") {
    return (
      <>
        <fieldset>
          <legend>Gia đình có bao nhiêu người sống thường xuyên?</legend>
          <p className={styles.help}>Không cần cung cấp tên hoặc ảnh thành viên.</p>
          <RadioChoices
            name="household-size"
            value={answers.householdSize}
            choices={householdChoices}
            onChange={(value) => setAnswer("householdSize", value)}
          />
        </fieldset>
        <fieldset className={styles.secondaryQuestion}>
          <legend>Ai thường cùng bạn tham gia quyết định?</legend>
          <p className={styles.help}>Không bắt buộc. Chọn những người phù hợp.</p>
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
            Home Vision sẽ chuẩn bị nhu cầu cho {householdChoices
              .find((choice) => choice.value === answers.householdSize)
              ?.label.toLocaleLowerCase("vi")} và giữ người cùng quyết định trong
            cuộc trao đổi.
          </p>
        ) : null}
      </>
    );
  }

  if (stage === "lifestyle") {
    return (
      <fieldset>
        <legend>Những hoạt động nào ảnh hưởng nhiều nhất đến cách gia đình sống?</legend>
        <p className={styles.help}>Chọn ít nhất một. Có thể chọn nhiều hoạt động.</p>
        <CheckboxChoices
          values={answers.routines ?? []}
          choices={routineChoices}
          onToggle={(value: Routine) =>
            setAnswer("routines", toggleValue(answers.routines ?? [], value))
          }
        />
        {answers.routines?.length ? (
          <p className={styles.reflection} role="status">
            Home Vision sẽ dùng {answers.routines.length} tình huống sống này để
            kiểm tra công năng, sự riêng tư và khả năng di chuyển.
          </p>
        ) : null}
      </fieldset>
    );
  }

  if (stage === "priorities") {
    return (
      <fieldset>
        <legend>Chọn đúng 3 điều quan trọng nhất với gia đình.</legend>
        <p className={styles.help}>
          Khi đã chọn 3, bỏ chọn một mục để thay bằng ưu tiên khác.
        </p>
        <CheckboxChoices
          values={answers.priorities ?? []}
          choices={priorityChoices}
          limit={3}
          onToggle={(value: Priority) =>
            setAnswer(
              "priorities",
              toggleValue(answers.priorities ?? [], value),
            )
          }
        />
        <p className={styles.selectionCount} aria-live="polite">
          Đã chọn {answers.priorities?.length ?? 0}/3 ưu tiên
        </p>
        {answers.priorities?.length === 3 ? (
          <p className={styles.reflection} role="status">
            Đây là Home DNA snapshot đầu tiên. Ở bước kiểm tra lại, bạn có thể
            sửa nếu Home Vision diễn đạt chưa đúng.
          </p>
        ) : null}
      </fieldset>
    );
  }

  return (
    <>
      <fieldset>
        <legend>Hiện tại gia đình đã có khu đất chưa?</legend>
        <p className={styles.help}>
          Cả hai trạng thái đều có thể tiếp tục; kết quả sẽ khác nhau.
        </p>
        <RadioChoices
          name="site-mode"
          value={answers.siteMode}
          choices={[
            {
              value: "known",
              label: "Đã có đất",
              description: "Dùng thông tin bạn biết và ghi rõ phần chưa xác minh.",
            },
            {
              value: "unknown",
              label: "Chưa có đất",
              description: "Tạo định hướng không phụ thuộc một lô đất cụ thể.",
            },
          ]}
          onChange={(value) => setAnswer("siteMode", value)}
        />
      </fieldset>

      {answers.siteMode === "known" ? (
        <fieldset className={styles.secondaryQuestion}>
          <legend>Bạn đã biết kích thước cơ bản của khu đất chưa?</legend>
          <RadioChoices
            name="site-dimensions"
            value={answers.siteDimensions}
            choices={[
              { value: "known", label: "Tôi đã có kích thước cơ bản" },
              { value: "unknown", label: "Tôi chưa biết kích thước" },
            ]}
            onChange={(value) => setAnswer("siteDimensions", value)}
          />
        </fieldset>
      ) : null}

      {answers.siteMode ? (
        <>
          <fieldset className={styles.secondaryQuestion}>
            <legend>Gia đình đang cân nhắc bao nhiêu tầng?</legend>
            <RadioChoices
              name="floors"
              value={answers.floors}
              choices={floorChoices}
              onChange={(value) => setAnswer("floors", value)}
            />
          </fieldset>
          <fieldset className={styles.secondaryQuestion}>
            <legend>Khoảng ngân sách xây dựng đang cân nhắc?</legend>
            <p className={styles.help}>
              Chỉ dùng khoảng để tránh khuyến nghị lệch phạm vi; không hỏi thu nhập.
            </p>
            <RadioChoices
              name="budget"
              value={answers.budgetBand}
              choices={budgetChoices}
              onChange={(value) => setAnswer("budgetBand", value)}
            />
          </fieldset>
        </>
      ) : null}
    </>
  );
}
