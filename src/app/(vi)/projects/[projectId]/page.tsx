import type { Metadata } from "next";
import { ProjectOverview } from "@/components/project-overview/project-overview";

export const metadata: Metadata = {
  title: "Tổng quan dự án | Home Vision",
  description: "Xem tiến trình và tiếp tục dự án Home Vision của gia đình bạn.",
  robots: { index: false, follow: false, nocache: true },
};

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectOverview key={projectId} projectId={projectId} />;
}
