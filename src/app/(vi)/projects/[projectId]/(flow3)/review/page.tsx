import { OwnerReviewScreen } from "@/components/result/version-review-screen";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <OwnerReviewScreen projectId={projectId} />;
}
