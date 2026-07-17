import type { Metadata } from "next";
import Link from "next/link";
import { enSystemCopy } from "@/i18n/locales/en/system";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: enSystemCopy.notFoundTitle,
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main>
      <h1>{enSystemCopy.notFoundTitle}</h1>
      <p>{enSystemCopy.notFoundBody}</p>
      <Link href="/">{enSystemCopy.home}</Link>
    </main>
  );
}
