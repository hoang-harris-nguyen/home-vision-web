import type { Metadata } from "next";
import { MarketingPage } from "@/components/marketing/marketing-page";
import { getMarketingCopy } from "@/i18n/marketing-copy";
import { siteUrl } from "@/lib/site";

const copy = getMarketingCopy("en");

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: copy.meta.title,
  description: copy.meta.description,
  keywords: [...copy.meta.keywords],
  alternates: {
    canonical: "/en",
    languages: {
      vi: "/",
      en: "/en",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["vi_VN"],
    url: "/en",
    title: copy.meta.title,
    description: copy.meta.description,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.meta.title,
    description: copy.meta.description,
  },
};

export default function EnglishHomePage() {
  return <MarketingPage locale="en" />;
}
