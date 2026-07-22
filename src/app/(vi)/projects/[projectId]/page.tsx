import type { Metadata } from "next";
import { ProjectOverview } from "@/components/project-overview/project-overview";
import { viProjectCopy } from "@/i18n/locales/vi/project";

export const metadata: Metadata = {
  title: viProjectCopy.metadata.title,
  description: viProjectCopy.metadata.description,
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
