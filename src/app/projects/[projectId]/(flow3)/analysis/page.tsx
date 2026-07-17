import { AnalysisScreen } from "@/components/result/result-screen";

export default async function AnalysisPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <AnalysisScreen projectId={projectId} />;
}
