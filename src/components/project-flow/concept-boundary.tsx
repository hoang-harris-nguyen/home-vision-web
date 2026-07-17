import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import styles from "./project-flow-shell.module.css";
export function ConceptBoundary({ locale = "vi" }: { locale?: "vi" | "en" }) {
  if (locale === "en") {
    return (
      <p className={styles.boundaryCopy}>
        <strong>A discussion concept — not a construction drawing.</strong>{" "}
        Dimensions, regulations, structure, cost, and site conditions must be
        verified by qualified architects and engineers.
      </p>
    );
  }
  return (
    <p className={styles.boundaryCopy}>
      <strong>
        {viRuntimeCopy["components_projectFlow_conceptBoundary.copy001"]}
      </strong>{" "}
      {viRuntimeCopy["components_projectFlow_conceptBoundary.copy002"]}
    </p>
  );
}
