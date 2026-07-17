import { ResultScreen } from "@/components/result/result-screen";

export default async function ResultPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ResultScreen projectId={projectId} />;
}
