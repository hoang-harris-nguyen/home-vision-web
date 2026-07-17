import { getMarketingCopy } from "@/i18n/marketing-copy";
import type { Locale } from "@/lib/i18n";
import { siteName, siteUrl } from "@/lib/site";

export function SeoJsonLd({ locale }: { locale: Locale }) {
  const copy = getMarketingCopy(locale);
  const language = locale === "en" ? "en-US" : "vi-VN";
  const canonicalUrl = new URL(
    locale === "en" ? "/en" : "/",
    siteUrl,
  ).toString();
  const organizationId = new URL("/#organization", siteUrl).toString();
  const primaryImageId = new URL("/#primaryimage", siteUrl).toString();

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteName,
        url: canonicalUrl,
        logo: new URL("/brand/home-vision-mark.svg", siteUrl).toString(),
        description: copy.meta.description,
      },
      {
        "@type": "WebSite",
        "@id": new URL("/#website", siteUrl).toString(),
        name: siteName,
        url: canonicalUrl,
        inLanguage: language,
        publisher: { "@id": organizationId },
      },
      {
        "@type": "ImageObject",
        "@id": primaryImageId,
        contentUrl: new URL(
          "/images/clarify-needs-before-townhouse-design-v2.webp",
          siteUrl,
        ).toString(),
        caption: copy.hero.caption,
        inLanguage: language,
      },
      {
        "@type": "WebPage",
        "@id": new URL("/#webpage", siteUrl).toString(),
        name: copy.meta.title,
        description: copy.meta.description,
        url: canonicalUrl,
        inLanguage: language,
        isPartOf: { "@id": new URL("/#website", siteUrl).toString() },
        about: { "@id": organizationId },
        primaryImageOfPage: { "@id": primaryImageId },
      },
      {
        "@type": "FAQPage",
        "@id": new URL("/#faq", siteUrl).toString(),
        mainEntity: copy.faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
