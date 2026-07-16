import type { Metadata } from "next";
import { PublicReviewRoute } from "@/components/result/public-review-route";

export const metadata: Metadata = {
  title: "Review concept | Home Vision",
  robots: { index: false, follow: false },
};

export default async function PublicReviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PublicReviewRoute token={token} />;
}
