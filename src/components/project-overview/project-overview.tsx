"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { browserApiClient } from "@/api/client/browser-api-client";
import {
  projectProgressIndex,
  projectResumePath,
  projectStageLabel,
  type ProjectStage,
} from "@/components/project-flow/project-navigation";
import { homeDnaConfirmationCopy } from "@/i18n/locales/vi/home-dna";
import styles from "./project-overview.module.css";

type ProjectClient = Pick<ReturnType<typeof createApiClient>, "getProject">;
type ProjectReadModel = Awaited<ReturnType<ProjectClient["getProject"]>>;
type IntakeCompletionStatus =
  ProjectReadModel["intake"]["completion"][keyof ProjectReadModel["intake"]["completion"]];
type LoadState =
  | { status: "loading" }
  | { status: "ready"; project: ProjectReadModel }
  | { status: "authentication" | "not-found" | "invalid" | "error" };

const journeySteps = [
  "Home DNA",
  "Hiểu đúng nhu cầu",
  "Kết quả",
  "Thay đổi",
  "Phiên bản",
  "Gia đình review",
] as const;

const homeDnaSteps = [
  { id: "family", label: "Gia đình" },
  { id: "lifestyle", label: "Lối sống" },
  { id: "priorities", label: "Ưu tiên" },
  { id: "site", label: "Khu đất" },
  { id: "review", label: "Rà soát" },
] as const satisfies ReadonlyArray<{
  id: keyof ProjectReadModel["intake"]["completion"];
  label: string;
}>;

const homeTypeLabels: Record<
  ProjectReadModel["project"]["homeType"],
  string
> = {
  townhouse: "Nhà phố",
  villa: "Biệt thự",
  apartment: "Căn hộ",
  renovation: "Cải tạo",
  other: "Loại nhà khác",
};

export function ProjectOverview({
  projectId,
  client = browserApiClient,
}: {
  projectId: string;
  client?: ProjectClient;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void client
      .getProject(projectId, { signal: controller.signal })
      .then((project) => {
        if (active) setState({ status: "ready", project });
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        if (error instanceof ApiRequestError) {
          if (error.status === 401) setState({ status: "authentication" });
          else if (error.status === 404) setState({ status: "not-found" });
          else if (error.status === 400) setState({ status: "invalid" });
          else setState({ status: "error" });
          return;
        }
        setState({ status: "error" });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt, client, projectId]);

  if (state.status === "loading") {
    return <OverviewLoading />;
  }
  if (state.status !== "ready") {
    return (
      <OverviewError
        status={state.status}
        onRetry={() => {
          setState({ status: "loading" });
          setAttempt((current) => current + 1);
        }}
      />
    );
  }

  const { project } = state;
  const identity = project.project;
  const currentStep = projectProgressIndex(identity.stage);
  const intakeStatuses = homeDnaSteps.map(
    (step) => project.intake.completion[step.id],
  );
  const completedIntake = intakeStatuses.filter(
    (completion) => completion === "COMPLETE",
  ).length;
  const inProgressIntake = intakeStatuses.filter(
    (completion) => completion === "IN_PROGRESS",
  ).length;

  return (
    <main className={styles.page}>
      <nav className={styles.topNav} aria-label="Điều hướng dự án">
        <Link href="/console">← Về console</Link>
        <span>{projectStageLabel(identity.stage)}</span>
      </nav>

      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>TỔNG QUAN DỰ ÁN</p>
          <h1>{identity.name}</h1>
          <p>
            {homeTypeLabels[identity.homeType]} · Cập nhật {formatDate(identity.updatedAt)}
          </p>
        </div>
        <Link
          className={styles.primaryAction}
          href={projectResumePath(identity.id, identity.stage)}
        >
          {nextActionLabel(identity.stage)}
        </Link>
      </header>

      <section className={styles.journey} aria-labelledby="journey-title">
        <div className={styles.sectionHeading}>
          <p>01</p>
          <h2 id="journey-title">Hành trình dự án</h2>
        </div>
        <ol>
          {journeySteps.map((step, index) => {
            const status = stepStatus(identity.stage, index, currentStep);
            return (
              <li key={step} data-status={status} aria-current={status === "current" ? "step" : undefined}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{step}</strong>
                <small>{statusLabel(status)}</small>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={styles.snapshot} aria-labelledby="snapshot-title">
        <div className={styles.sectionHeading}>
          <p>02</p>
          <h2 id="snapshot-title">Trạng thái hiện tại</h2>
        </div>
        <dl>
          <div><dt>Home DNA</dt><dd>{homeDnaProgressLabel(completedIntake, inProgressIntake)}</dd></div>
          <div><dt>Phiên bản</dt><dd>{identity.currentProjectVersionId ? "Có phiên bản hiện tại" : "Chưa có phiên bản"}</dd></div>
          <div><dt>Gia đình</dt><dd>{project.privateReview ? "Review đang mở" : "Chưa mở review"}</dd></div>
        </dl>
        <ol className={styles.intakeSteps} aria-label="Tiến trình Home DNA">
          {homeDnaSteps.map((step, index) => {
            const completion = project.intake.completion[step.id];
            const status = intakeStepStatus(completion);
            return (
              <li
                key={step.id}
                data-status={status}
                aria-current={status === "in-progress" ? "step" : undefined}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{step.label}</strong>
                <small>{intakeStepStatusLabel(completion)}</small>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}

function homeDnaProgressLabel(completed: number, inProgress: number): string {
  const completedLabel = `${completed}/${homeDnaSteps.length} phần đã hoàn thành`;
  return inProgress > 0 ? `${completedLabel} · ${inProgress} đang làm` : completedLabel;
}

function intakeStepStatus(
  completion: IntakeCompletionStatus,
) {
  if (completion === "COMPLETE") return "complete" as const;
  if (completion === "IN_PROGRESS") return "in-progress" as const;
  return "not-started" as const;
}

function intakeStepStatusLabel(
  completion: IntakeCompletionStatus,
): string {
  if (completion === "COMPLETE") return "Đã hoàn thành";
  if (completion === "IN_PROGRESS") return "Đang thực hiện";
  return "Chưa bắt đầu";
}

function stepStatus(stage: ProjectStage, index: number, current: number) {
  if (stage === "COMPLETED") return "complete" as const;
  if (index < current) return "complete" as const;
  if (index === current) return "current" as const;
  return "upcoming" as const;
}

function statusLabel(status: "complete" | "current" | "upcoming") {
  if (status === "complete") return "Đã hoàn thành";
  if (status === "current") return "Đang thực hiện";
  return "Chưa đến bước này";
}

function nextActionLabel(stage: ProjectStage): string {
  if (stage === "READINESS" || stage === "HOME_DNA_DRAFT") return "Tiếp tục Home DNA";
  if (stage === "UNDERSTANDING_REVIEW") {
    return homeDnaConfirmationCopy.reopenConfirmed;
  }
  if (stage === "ANALYSIS_PENDING" || stage === "ANALYSIS_RUNNING") return "Xem tiến trình phân tích";
  if (stage === "LIGHT_RESULT_READY" || stage === "COMPLETED") return "Xem kết quả";
  if (stage === "CHANGE_DRAFT" || stage === "CHANGE_PREVIEW") return "Tiếp tục thay đổi";
  if (stage === "VERSION_GENERATING" || stage === "VERSION_READY") return "Xem phiên bản";
  return "Mở bước hiện tại";
}

function OverviewLoading() {
  return <main className={styles.loading} aria-busy="true" aria-label="Đang tải tổng quan dự án"><span /><span /><span /></main>;
}

function OverviewError({ status, onRetry }: { status: Exclude<LoadState["status"], "loading" | "ready">; onRetry: () => void }) {
  const content = status === "authentication"
    ? ["Cần đăng nhập để mở dự án", "Đăng nhập lại để tiếp tục dự án của bạn."]
    : status === "not-found"
      ? ["Không tìm thấy dự án", "Dự án không tồn tại hoặc bạn không có quyền truy cập."]
      : status === "invalid"
        ? ["Đường dẫn dự án không hợp lệ", "Hãy quay lại console để chọn một dự án."]
        : ["Chưa thể mở dự án", "Dữ liệu của bạn vẫn an toàn. Vui lòng thử lại."];
  return (
    <main className={styles.errorState}>
      <p className={styles.eyebrow}>TỔNG QUAN DỰ ÁN</p>
      <h1>{content[0]}</h1><p>{content[1]}</p>
      <div>{status === "authentication" ? <Link href="/login">Đăng nhập</Link> : status === "error" ? <button type="button" onClick={onRetry}>Thử lại</button> : null}<Link href="/console">Về console</Link></div>
    </main>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}
