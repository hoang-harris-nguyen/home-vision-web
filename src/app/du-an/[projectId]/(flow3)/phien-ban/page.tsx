import { VersionScreen } from "@/components/result/version-review-screen";

export default async function VersionsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <VersionScreen projectId={projectId} />;
}
