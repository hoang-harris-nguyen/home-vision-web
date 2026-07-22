import type { Metadata } from "next";
import { AccountPage } from "@/components/account/account-page";
import { viConsoleCopy } from "@/i18n/locales/vi/console";

export const metadata: Metadata = {
  title: viConsoleCopy.accountMetadata.title,
  description: viConsoleCopy.accountMetadata.description,
  robots: { index: false, follow: false, nocache: true },
};

export default function ConsoleAccountPage() {
  return <AccountPage />;
}
