import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl.toString(),
      lastModified: new Date("2026-07-14"),
      changeFrequency: "monthly",
      priority: 1,
      alternates: {
        languages: {
          vi: siteUrl.toString(),
          en: new URL("/en", siteUrl).toString(),
        },
      },
      images: [
        new URL("/images/lam-ro-nhu-cau-truoc-thiet-ke-nha-pho-v2.webp", siteUrl).toString(),
      ],
    },
    {
      url: new URL("/en", siteUrl).toString(),
      lastModified: new Date("2026-07-15"),
      changeFrequency: "monthly",
      priority: 0.9,
      alternates: {
        languages: {
          vi: siteUrl.toString(),
          en: new URL("/en", siteUrl).toString(),
        },
      },
      images: [
        new URL("/images/lam-ro-nhu-cau-truoc-thiet-ke-nha-pho-v2.webp", siteUrl).toString(),
      ],
    },
  ];
}
