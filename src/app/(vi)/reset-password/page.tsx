import type { Metadata } from "next";
import { PasswordResetPage } from "@/components/auth/password-reset-page";
import { viAuthCopy } from "@/i18n/locales/vi/auth";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: viAuthCopy.passwordResetRequestTitle,
  description: viAuthCopy.passwordResetRequestBody,
  alternates: { canonical: "/reset-password" },
  robots: { index: false, follow: false, nocache: true },
};

export default function PasswordResetPageRoute() {
  return <PasswordResetPage />;
}
