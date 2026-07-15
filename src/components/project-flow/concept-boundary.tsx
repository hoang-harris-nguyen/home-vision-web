import styles from "./project-flow-shell.module.css";

export function ConceptBoundary() {
  return (
    <p className={styles.boundaryCopy}>
      <strong>Concept để thảo luận — không phải bản vẽ thi công.</strong>{" "}
      Kích thước, pháp lý, kết cấu, chi phí và điều kiện khu đất cần được kiến
      trúc sư/kỹ sư xác minh.
    </p>
  );
}
