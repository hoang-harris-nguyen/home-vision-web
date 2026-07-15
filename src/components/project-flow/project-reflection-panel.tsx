"use client";

import { type ReactNode, useId, useState } from "react";
import styles from "./project-flow-shell.module.css";

type ProjectReflectionPanelProps = {
  label: string;
  children: ReactNode;
};

export function ProjectReflectionPanel({
  label,
  children,
}: ProjectReflectionPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const headingId = useId();
  const contentId = useId();

  return (
    <aside
      className={styles.reflectionPanel}
      role="region"
      aria-labelledby={headingId}
    >
      <button
        className={styles.reflectionToggle}
        type="button"
        aria-controls={contentId}
        aria-expanded={expanded}
        onClick={() => setExpanded((current) => !current)}
      >
        <span id={headingId}>{label}</span>
        <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      <div
        className={`${styles.reflectionContent} ${expanded ? styles.reflectionExpanded : ""}`}
        id={contentId}
      >
        {children}
      </div>
    </aside>
  );
}
