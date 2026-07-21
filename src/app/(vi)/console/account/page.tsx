import type { Metadata } from "next";
import { AccountPage } from "@/components/account/account-page";

export const metadata: Metadata = {
  title: "Tài khoản | Home Vision",
  description: "Quản lý thông tin đăng nhập và phiên Home Vision hiện tại.",
  robots: { index: false, follow: false, nocache: true },
};

export default function ConsoleAccountPage() {
  return <AccountPage />;
}
