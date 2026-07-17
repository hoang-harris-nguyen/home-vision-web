import type { Metadata } from "next";
import { ReadinessPageView } from "@/components/readiness/readiness-page";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Check your fit | Home Vision",
  description:
    "Answer three questions to see whether Home Vision fits your family's current townhouse planning stage.",
  alternates: {
    canonical: "/en/get-started",
    languages: {
      vi: "/get-started",
      en: "/en/get-started",
    },
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function EnglishReadinessPage() {
  return <ReadinessPageView locale="en" />;
}
