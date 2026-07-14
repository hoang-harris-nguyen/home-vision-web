import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl.toString(),
      lastModified: new Date("2026-07-14"),
      changeFrequency: "monthly",
      priority: 1,
      images: [
        new URL(
          "/images/home-vision-brief-nhu-cau-nha-pho.png",
          siteUrl,
        ).toString(),
      ],
    },
  ];
}
