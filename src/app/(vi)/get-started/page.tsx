import type { Metadata } from "next";
import { ReadinessPageView } from "@/components/readiness/readiness-page";
import { viSystemCopy } from "@/i18n/locales/vi/system";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: viSystemCopy.readinessMetadata.title,
  description: viSystemCopy.readinessMetadata.description,
  alternates: { canonical: "/get-started" },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ReadinessPage() {
  return <ReadinessPageView locale="vi" />;
}
