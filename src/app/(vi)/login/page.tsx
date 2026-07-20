import type { Metadata } from "next";
import { viAuthCopy } from "@/i18n/locales/vi/auth";
import { siteUrl } from "@/lib/site";
import { AuthPageHeader } from "@/components/auth/auth-page-header";
import { LoginPageView } from "@/components/auth/login-page-view";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: viAuthCopy.loginMetadataTitle,
  description: viAuthCopy.loginBody,
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false, nocache: true },
};

export default function LoginPage() {
  return (
    <div>
      <AuthPageHeader />
      <LoginPageView />
    </div>
  );
}
