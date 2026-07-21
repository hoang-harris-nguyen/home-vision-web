import type { Metadata } from "next";
import Script from "next/script";
import { Be_Vietnam_Pro, Newsreader } from "next/font/google";
import { getMarketingCopy } from "@/i18n/marketing-copy";
import { siteName, siteUrl } from "@/lib/site";
import { themeInitializer } from "@/lib/theme";
import "../globals.css";

const sans = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const serif = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  display: "swap",
});
const copy = getMarketingCopy("vi");

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: copy.meta.title,
  description: copy.meta.description,
  applicationName: siteName,
  keywords: [...copy.meta.keywords],
  alternates: {
    canonical: "/",
    languages: { vi: "/", en: "/en", "x-default": "/" },
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    alternateLocale: ["en_US"],
    url: "/",
    siteName,
    title: copy.meta.title,
    description: copy.meta.description,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.meta.title,
    description: copy.meta.description,
  },
  robots: { index: true, follow: true },
  category: "home planning",
};

export default function VietnameseRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        {children}
        <Script id="theme-initializer" strategy="beforeInteractive">
          {themeInitializer}
        </Script>
      </body>
    </html>
  );
}
