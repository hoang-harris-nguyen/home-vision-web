"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ConceptBoundary } from "@/components/project-flow/concept-boundary";
import { ProjectFlowShell } from "@/components/project-flow/project-flow-shell";
import { useFlow3 } from "./flow3-provider";
import styles from "./flow3.module.css";

const stageLabels = [
  "Phân tích",
  "Kết quả",
  "Tổng thể",
  "Thay đổi",
  "Phiên bản",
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
      homeLabel="Trang chủ Home Vision"
      projectName={state.projectName}
      saveStatus="Đã lưu trong phiên"
      continueLater={<Link href="/">Tiếp tục sau</Link>}
      stages={stageLabels.map((label, index) => ({
        id: label,
        label,
        status: index < currentStage ? "complete" : index === currentStage ? "current" : "upcoming",
        detail: index < currentStage ? "Đã hoàn tất" : index === currentStage ? "Đang thực hiện" : undefined,
      }))}
      stageLabel="Tiến trình Flow 3"
      reflectionLabel="Hồ sơ quyết định"
      reflection={
        <div className={styles.reflection}>
          <p className={styles.eyebrow}>Decision record · Có thể kiểm tra</p>
          <h2>Trạng thái hiện tại</h2>
          <dl>
            <div><dt>Home DNA</dt><dd>Đã xác nhận</dd></div>
            <div><dt>Concept</dt><dd>{state.overall === "CONFIRMED" ? "Đã xác nhận hướng" : "Đang xem xét"}</dd></div>
            <div><dt>Phiên bản</dt><dd>{currentVersion?.label ?? "V1"}</dd></div>
          </dl>
          <h3>Ưu tiên đang giữ</h3>
          <ul>
            <li>Không gian sinh hoạt chung</li>
            <li>Lưu trữ gọn gàng</li>
            <li>Riêng tư khi cần</li>
          </ul>
          <Link prefetch={false} href={`/du-an/${projectId}/home-dna`}>
            Xem nguồn Home DNA
          </Link>
        </div>
      }
      boundary={<ConceptBoundary />}
    >
      {children}
    </ProjectFlowShell>
  );
}
