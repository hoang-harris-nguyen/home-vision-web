import styles from "./home-dna.module.css";
import type { HomeDnaSummary } from "./home-dna-model";

type SummarySection = "family" | "priorities" | "site";

function SummaryGroup({
  title,
  items,
  editSection,
  onEdit,
}: {
  title: string;
  items: string[];
  editSection: SummarySection;
  onEdit?: (section: SummarySection) => void;
}) {
  return (
    <section className={styles.summaryGroup}>
      <header>
        <h3>{title}</h3>
        {onEdit ? (
          <button
            type="button"
            aria-label={`Sửa ${title}`}
            onClick={() => onEdit(editSection)}
          >
            Sửa
          </button>
        ) : null}
      </header>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>Chưa có thông tin ở nhóm này.</p>
      )}
    </section>
  );
}

export function HomeDnaSummaryView({
  summary,
  onEdit,
}: {
  summary: HomeDnaSummary;
  onEdit?: (section: SummarySection) => void;
}) {
  return (
    <div className={styles.summaryGrid}>
      <SummaryGroup
        title="Điều đã biết"
        items={summary.facts}
        editSection="family"
        onEdit={onEdit}
      />
      <SummaryGroup
        title="Điều phải giữ"
        items={summary.hardConstraints}
        editSection="site"
        onEdit={onEdit}
      />
      <SummaryGroup
        title="Điều đang ưu tiên"
        items={summary.flexiblePriorities}
        editSection="priorities"
        onEdit={onEdit}
      />
      <SummaryGroup
        title="Điều chưa rõ"
        items={summary.unknowns}
        editSection="site"
        onEdit={onEdit}
      />
    </div>
  );
}
