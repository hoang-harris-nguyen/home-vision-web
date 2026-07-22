import type { Metadata } from "next";
import { ConsoleDashboard } from "@/components/console/console-dashboard";
import { viConsoleCopy } from "@/i18n/locales/vi/console";

export const metadata: Metadata = {
  title: viConsoleCopy.metadata.title,
  description: viConsoleCopy.metadata.description,
  robots: { index: false, follow: false, nocache: true },
};

export default function ConsolePage() {
  return <ConsoleDashboard allowGuest />;
}
