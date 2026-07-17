import type { Metadata } from "next";
import { EmailVerification } from "@/components/auth/email-verification";
import { viAuthCopy } from "@/i18n/locales/vi/auth";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: viAuthCopy.verificationMetadataTitle,
  description: viAuthCopy.verificationTitle,
  alternates: { canonical: "/auth/verify-email" },
  robots: { index: false, follow: false, nocache: true },
};

export default function VerifyEmailPage() {
  return <EmailVerification />;
}
