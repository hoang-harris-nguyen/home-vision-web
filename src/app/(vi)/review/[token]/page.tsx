import type { Metadata } from "next";
import { PublicReviewRoute } from "@/components/result/public-review-route";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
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
