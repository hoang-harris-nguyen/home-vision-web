import { ChangeScreen } from "@/components/result/change-screen";

export default async function ChangePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ChangeScreen projectId={projectId} />;
}
