import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import { viProjectCopy } from "@/i18n/locales/vi/project";
import type { ReactNode } from "react";
import { ProjectReflectionPanel } from "./project-reflection-panel";
import { AuthSessionControls } from "@/components/auth/auth-session-controls";
import Image from "next/image";
import Link from "next/link";
import { AppearanceControls } from "@/components/ui/appearance-controls";
import { ProjectStageRail, type ProjectFlowStage } from "./project-stage-rail";
import styles from "./project-flow-shell.module.css";
type ProjectFlowShellProps = {
  children: ReactNode;
  homeHref: string;
  homeLabel: string;
  stages: ProjectFlowStage[];
  stageLabel: string;
  reflection: ReactNode;
  reflectionLabel: string;
  boundary?: ReactNode;
  headerActions?: ReactNode;
  projectName?: string;
  saveStatus?: ReactNode;
  continueLater?: ReactNode;
  projectHref?: string;
  projectBackLabel?: string;
  lang?: string;
};
export function ProjectFlowShell({
  children,
  homeHref,
  homeLabel,
  stages,
  stageLabel,
  reflection,
  reflectionLabel,
  boundary,
  headerActions,
  projectName,
  saveStatus,
  continueLater,
  projectHref,
  projectBackLabel,
  lang,
}: ProjectFlowShellProps) {
  return (
    <div className={styles.pageShell} lang={lang}>
      <a className={styles.skipLink} href="#project-flow-main">
        {viRuntimeCopy["components_projectFlow_projectFlowShell.copy001"]}
      </a>
      <header className={styles.header}>
        <Link className={styles.logoLink} href={homeHref} aria-label={homeLabel}>
          <Image className={styles.logo} src="/brand/home-vision-logo-horizontal.svg" alt="Home Vision" width={300} height={94} priority />
        </Link>
        <div className={styles.headerContext}>
          {projectName ? <strong>{projectName}</strong> : null}
          {saveStatus ? (
            <span className={styles.saveStatus} aria-live="polite">
              {saveStatus}
            </span>
          ) : null}
          {!projectHref ? continueLater : null}
          {headerActions}
          <AppearanceControls
            locale={lang === "en" ? "en" : "vi"}
            alternateHref={lang === "en" ? "/" : "/en"}
          />
          <AuthSessionControls locale={lang === "en" ? "en" : "vi"} />
        </div>
      </header>
      {projectHref && projectBackLabel ? (
        <nav className={styles.projectNavigation} aria-label={viProjectCopy.flowNavigationLabel}>
          <Link href={projectHref} aria-label={projectBackLabel}>
            ← {projectBackLabel}
          </Link>
          {continueLater}
        </nav>
      ) : null}
      <main className={styles.flowGrid} id="project-flow-main">
        <ProjectStageRail label={stageLabel} stages={stages} />
        <section className={styles.mainPanel}>{children}</section>
        <ProjectReflectionPanel label={reflectionLabel}>
          {reflection}
        </ProjectReflectionPanel>
        {boundary ? (
          <aside className={styles.boundary}>{boundary}</aside>
        ) : null}
      </main>
    </div>
  );
}
