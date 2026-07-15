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
      <strong>Concept để thảo luận — không phải bản vẽ thi công.</strong>{" "}
      Kích thước, pháp lý, kết cấu, chi phí và điều kiện khu đất cần được kiến
      trúc sư/kỹ sư xác minh.
    </p>
  );
}
