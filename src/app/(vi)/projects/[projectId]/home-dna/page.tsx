import type { Metadata } from "next";
import { HomeDnaFlow } from "@/components/onboarding/home-dna-flow";
import { viSystemCopy } from "@/i18n/locales/vi/system";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: viSystemCopy.homeDnaMetadata.title,
  description: viSystemCopy.homeDnaMetadata.description,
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
