import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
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
      <header>
        <h3>{title}</h3>
      </header>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={`${item.editSection}:${item.text}`}>
              <span>{item.text}</span>
              {onEdit ? (
                <button
                  type="button"
                  aria-label={
                    viRuntimeCopy[
                      "components_onboarding_homeDnaSummary.copy001"
                    ] +
                    item.text.replace(
                      new RegExp(
                        viRuntimeCopy[
                          "components_onboarding_homeDnaSummary.copy002"
                        ],
                      ),
                      "",
                    )
                  }
                  onClick={() => onEdit(item.editSection)}
                >
                  {
                    viRuntimeCopy[
                      "components_onboarding_homeDnaSummary.copy003"
                    ]
                  }
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p>{viRuntimeCopy["components_onboarding_homeDnaSummary.copy004"]}</p>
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
        title={viRuntimeCopy["components_onboarding_homeDnaSummary.copy005"]}
        items={summary.facts}
        onEdit={onEdit}
      />
      <SummaryGroup
        title={viRuntimeCopy["components_onboarding_homeDnaSummary.copy006"]}
        items={summary.hardConstraints}
        onEdit={onEdit}
      />
      <SummaryGroup
        title={viRuntimeCopy["components_onboarding_homeDnaSummary.copy007"]}
        items={summary.flexiblePriorities}
        onEdit={onEdit}
      />
      <SummaryGroup
        title={viRuntimeCopy["components_onboarding_homeDnaSummary.copy008"]}
        items={summary.unknowns}
        onEdit={onEdit}
      />
    </div>
  );
}
