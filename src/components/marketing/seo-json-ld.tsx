import { faqItems } from "@/components/marketing/faq-section";
import {
  siteDescription,
  siteName,
  siteTitle,
  siteUrl,
} from "@/lib/site";

export function SeoJsonLd() {
  const canonicalUrl = siteUrl.toString();
  const organizationId = new URL("/#organization", siteUrl).toString();

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteName,
        url: canonicalUrl,
        logo: new URL("/brand/home-vision-mark.svg", siteUrl).toString(),
        description: siteDescription,
      },
      {
        "@type": "WebSite",
        "@id": new URL("/#website", siteUrl).toString(),
        name: siteName,
        url: canonicalUrl,
        inLanguage: "vi-VN",
        publisher: { "@id": organizationId },
      },
      {
        "@type": "WebPage",
        "@id": new URL("/#webpage", siteUrl).toString(),
        name: siteTitle,
        description: siteDescription,
        url: canonicalUrl,
        inLanguage: "vi-VN",
        isPartOf: { "@id": new URL("/#website", siteUrl).toString() },
        about: { "@id": organizationId },
      },
      {
        "@type": "FAQPage",
        "@id": new URL("/#faq", siteUrl).toString(),
        mainEntity: faqItems.map((item) => ({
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
