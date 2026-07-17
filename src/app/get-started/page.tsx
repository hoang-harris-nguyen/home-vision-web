import type { Metadata } from "next";
import { ReadinessPageView } from "@/components/readiness/readiness-page";

export const metadata: Metadata = {
  title: "Kiểm tra mức độ phù hợp | Home Vision",
  description:
    "Trả lời ba câu hỏi để biết Home Vision có phù hợp với giai đoạn chuẩn bị xây nhà phố của gia đình bạn hay không.",
  alternates: { canonical: "/get-started" },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ReadinessPage() {
  return <ReadinessPageView locale="vi" />;
}
