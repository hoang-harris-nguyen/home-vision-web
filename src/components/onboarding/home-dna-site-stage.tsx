import { budgetChoices, floorChoices } from "./home-dna-content";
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
          <legend>Hiện tại gia đình đã có khu đất chưa?</legend>
          <p className={styles.help}>
            Hai trạng thái có giá trị ngang nhau nhưng tạo ra output khác nhau.
          </p>
          <div className={styles.siteModeGrid}>
            <Choice
              name="site-mode"
              value="known"
              label="Đã có đất"
              description="Dùng dữ liệu bạn biết và ghi rõ phần chưa xác minh."
              checked={answers.siteMode === "known"}
              onChange={() => {
                setAnswer("siteMode", "known" as SiteMode);
                setAnswer("broadArea", undefined);
              }}
            />
            <Choice
              name="site-mode"
              value="unknown"
              label="Chưa có đất"
              description="Tạo định hướng không phụ thuộc một lô đất cụ thể."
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
            ? "Thông tin khu đất do gia đình cung cấp và chưa được xác minh pháp lý hoặc kỹ thuật."
            : answers.siteMode === "unknown"
              ? "Home Vision chỉ tạo Site Fit Profile dạng khoảng; không khuyên mua một lô cụ thể."
              : "Chọn một trạng thái để xem các câu hỏi phù hợp."}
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
          <legend>Bạn đã biết kích thước cơ bản chưa?</legend>
          <div className={styles.choiceGrid}>
            <Choice
              name="site-dimensions"
              value="known"
              label="Tôi đã có kích thước cơ bản"
              checked={answers.siteDimensions === "known"}
              onChange={() => setAnswer("siteDimensions", "known" as SiteKnowledge)}
            />
            <Choice
              name="site-dimensions"
              value="unknown"
              label="Tôi chưa biết kích thước"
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
                <span>Chiều rộng gần đúng</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  value={answers.siteWidthM ?? ""}
                  onChange={(event) =>
                    setAnswer(
                      "siteWidthM",
                      event.target.value ? Number(event.target.value) : undefined,
                    )
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Chiều dài gần đúng</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  value={answers.siteDepthM ?? ""}
                  onChange={(event) =>
                    setAnswer(
                      "siteDepthM",
                      event.target.value ? Number(event.target.value) : undefined,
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
          <legend>Khu vực ở mức rộng</legend>
          <p className={styles.help}>Không cần địa chỉ chính xác.</p>
          <label className={styles.field}>
            <span>Thành phố hoặc khu vực</span>
            <select
              value={answers.broadArea ?? ""}
              onChange={(event) => setAnswer("broadArea", event.target.value)}
            >
              <option value="">Chọn khu vực</option>
              <option value="Đà Nẵng">Đà Nẵng</option>
              <option value="TP.HCM">TP.HCM</option>
              <option value="Khu vực khác">Khu vực khác</option>
            </select>
          </label>
        </fieldset>
      )}

      <fieldset
        className={styles.secondaryQuestion}
        aria-describedby={errorField === "site-scope" ? errorId : undefined}
      >
        <legend>Số tầng và khoảng ngân sách</legend>
        <div className={styles.fieldGrid}>
          <div>
            <p className={styles.help}>Gia đình đang cân nhắc bao nhiêu tầng?</p>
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
            <p className={styles.help}>Dùng khoảng; không hỏi thu nhập.</p>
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
