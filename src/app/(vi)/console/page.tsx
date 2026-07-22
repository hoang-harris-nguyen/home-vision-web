import type { Metadata } from "next";
import { ConsoleDashboard } from "@/components/console/console-dashboard";

export const metadata: Metadata = {
  title: "Console dự án | Home Vision",
  description: "Quản lý và tiếp tục các dự án Home Vision của gia đình bạn.",
  robots: { index: false, follow: false, nocache: true },
};

export default function ConsolePage() {
  return <ConsoleDashboard allowGuest />;
}
