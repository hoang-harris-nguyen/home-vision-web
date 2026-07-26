import { ProjectStageRail, type ProjectFlowStage } from "@/components/project-flow/project-stage-rail";

const stages: ProjectFlowStage[] = [
  { id: "intake", label: "Nhu cầu ở", status: "complete", detail: "Đã xác định" },
  { id: "site", label: "Khu đất", status: "complete", detail: "Đã phân tích" },
  { id: "brief", label: "Bản tóm tắt", status: "current", detail: "Đang xem lại" },
  { id: "concept", label: "Ý tưởng", status: "upcoming" },
  { id: "review", label: "Đánh giá", status: "upcoming" },
];

export const Default = () => (
  <div style={{ maxWidth: 280 }}>
    <ProjectStageRail label="Tiến trình dự án" stages={stages} />
  </div>
);
