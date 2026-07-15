import { notFound } from "next/navigation";
import { Flow3Provider } from "@/components/result/flow3-provider";
import { ReviewerScreen } from "@/components/result/version-review-screen";

export default async function PublicReviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!token.startsWith("review-") || token.length <= "review-".length) notFound();
  const projectId = token.slice("review-".length);
  return (
    <Flow3Provider projectId={projectId}>
      <ReviewerScreen token={token} />
    </Flow3Provider>
  );
}
