"use client";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import { viProjectCopy } from "@/i18n/locales/vi/project";
import Link from "next/link";
import type { ReactNode } from "react";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import { useFlow3 } from "./flow3-provider";
import styles from "./flow3.module.css";
const stageLabels = [
  viRuntimeCopy["components_result_flow3Shell.copy001"],
  viRuntimeCopy["components_result_flow3Shell.copy002"],
  viRuntimeCopy["components_result_flow3Shell.copy003"],
  viRuntimeCopy["components_result_flow3Shell.copy004"],
  viRuntimeCopy["components_result_flow3Shell.copy005"],
  "Review",
];
export function Flow3Shell({
  projectId,
  currentStage,
  children,
}: {
  projectId: string;
  currentStage: number;
  children: ReactNode;
}) {
  const { state } = useFlow3();
  const currentVersion = state.versions.find(
    (version) => version.id === state.currentProjectVersionId,
  );
  return (
    <ProjectFlowShell
      lang="vi"
      homeHref="/"
      homeLabel={viRuntimeCopy["components_result_flow3Shell.copy006"]}
      projectName={state.projectName}
      saveStatus={viRuntimeCopy["components_result_flow3Shell.copy007"]}
      projectHref={`/projects/${encodeURIComponent(projectId)}`}
      projectBackLabel={viProjectCopy.overviewBackLabel}
      continueLater={
        <Link href="/console">
          {viRuntimeCopy["components_result_flow3Shell.copy008"]}
        </Link>
      }
      stages={stageLabels.map((label, index) => ({
        id: label,
        label,
        status:
          index < currentStage
            ? "complete"
            : index === currentStage
              ? "current"
              : "upcoming",
        detail:
          index < currentStage
            ? viRuntimeCopy["components_result_flow3Shell.copy009"]
            : index === currentStage
              ? viRuntimeCopy["components_result_flow3Shell.copy010"]
              : undefined,
      }))}
      stageLabel={viRuntimeCopy["components_result_flow3Shell.copy011"]}
      reflectionLabel={viRuntimeCopy["components_result_flow3Shell.copy012"]}
      reflection={
        <div className={styles.reflection}>
          <p className={styles.eyebrow}>
            {viRuntimeCopy["components_result_flow3Shell.copy013"]}
          </p>
          <h2>{viRuntimeCopy["components_result_flow3Shell.copy014"]}</h2>
          <dl>
            <div>
              <dt>Home DNA</dt>
              <dd>{viRuntimeCopy["components_result_flow3Shell.copy015"]}</dd>
            </div>
            <div>
              <dt>Concept</dt>
              <dd>
                {state.overall === "CONFIRMED"
                  ? viRuntimeCopy["components_result_flow3Shell.copy016"]
                  : viRuntimeCopy["components_result_flow3Shell.copy017"]}
              </dd>
            </div>
            <div>
              <dt>{viRuntimeCopy["components_result_flow3Shell.copy018"]}</dt>
              <dd>{currentVersion?.label ?? "V1"}</dd>
            </div>
          </dl>
          <h3>{viRuntimeCopy["components_result_flow3Shell.copy019"]}</h3>
          <ul>
            <li>{viRuntimeCopy["components_result_flow3Shell.copy020"]}</li>
            <li>{viRuntimeCopy["components_result_flow3Shell.copy021"]}</li>
            <li>{viRuntimeCopy["components_result_flow3Shell.copy022"]}</li>
          </ul>
          <Link href={`/projects/${projectId}/home-dna`}>
            {viRuntimeCopy["components_result_flow3Shell.copy023"]}
          </Link>
        </div>
      }
      boundary={<ConceptBoundary />}
    >
      {children}
    </ProjectFlowShell>
  );
}
