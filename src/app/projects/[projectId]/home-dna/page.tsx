import type { Metadata } from "next";
import { HomeDnaFlow } from "@/components/onboarding/home-dna-flow";

export const metadata: Metadata = {
  title: "Làm rõ nhu cầu gia đình | Home Vision",
  description:
    "Từng bước biến cách gia đình sống, các ưu tiên và thông tin khu đất thành một Home DNA có thể kiểm tra và điều chỉnh.",
  robots: { index: false, follow: false },
};

export default async function ProjectHomeDnaPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <HomeDnaFlow projectId={projectId} />;
}
