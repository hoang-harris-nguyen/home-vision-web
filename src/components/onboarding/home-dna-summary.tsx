import styles from "./home-dna.module.css";
import type {
  HomeDnaEditSection,
  HomeDnaSummary,
  HomeDnaSummaryItem,
} from "./home-dna-model";

function SummaryGroup({
  title,
  items,
  onEdit,
}: {
  title: string;
  items: HomeDnaSummaryItem[];
  onEdit?: (section: HomeDnaEditSection) => void;
}) {
  return (
    <section className={styles.summaryGroup}>
      <header><h3>{title}</h3></header>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={`${item.editSection}:${item.text}`}>
              <span>{item.text}</span>
              {onEdit ? (
                <button
                  type="button"
                  aria-label={`Sửa ${item.text.replace(/ chưa được chốt$/, "")}`}
                  onClick={() => onEdit(item.editSection)}
                >
                  Sửa
                </button>
              ) : null}
            </li>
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
  onEdit?: (section: HomeDnaEditSection) => void;
}) {
  return (
    <div className={styles.summaryGrid}>
      <SummaryGroup
        title="Điều đã biết"
        items={summary.facts}
        onEdit={onEdit}
      />
      <SummaryGroup
        title="Điều phải giữ"
        items={summary.hardConstraints}
        onEdit={onEdit}
      />
      <SummaryGroup
        title="Điều đang ưu tiên"
        items={summary.flexiblePriorities}
        onEdit={onEdit}
      />
      <SummaryGroup
        title="Điều chưa rõ"
        items={summary.unknowns}
        onEdit={onEdit}
      />
    </div>
  );
}
