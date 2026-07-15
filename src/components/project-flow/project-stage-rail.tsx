import styles from "./project-flow-shell.module.css";

export type ProjectFlowStage = {
  id: string;
  label: string;
  status: "complete" | "current" | "upcoming";
  detail?: string;
};

type ProjectStageRailProps = {
  label: string;
  stages: ProjectFlowStage[];
};

export function ProjectStageRail({ label, stages }: ProjectStageRailProps) {
  return (
    <nav className={styles.stageRail} aria-label={label}>
      <ol>
        {stages.map((stage, index) => (
          <li
            className={styles[stage.status]}
            key={stage.id}
            aria-current={stage.status === "current" ? "step" : undefined}
          >
            <span aria-hidden="true">
              {stage.status === "complete" ? "✓" : index + 1}
            </span>
            <strong>{stage.label}</strong>
            {stage.detail ? <small>{stage.detail}</small> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
