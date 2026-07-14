import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ReadinessCheck } from "@/components/readiness/readiness-check";
import styles from "./readiness.module.css";

export const metadata: Metadata = {
  title: "Kiểm tra mức độ phù hợp | Home Vision",
  description:
    "Trả lời ba câu hỏi để biết Home Vision có phù hợp với giai đoạn chuẩn bị xây nhà phố của gia đình bạn hay không.",
  alternates: { canonical: "/bat-dau" },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function ReadinessPage() {
  return (
    <div className={styles.pageShell}>
      <a className={styles.skipLink} href="#noi-dung-chinh">
        Bỏ qua đến nội dung chính
      </a>
      <header className={styles.siteHeader}>
        <Link href="/" aria-label="Trang chủ Home Vision">
          <Image
            className={styles.logo}
            src="/brand/home-vision-logo-horizontal.svg"
            alt="Home Vision"
            width={300}
            height={94}
            priority
          />
        </Link>
        <Link href="/">Về trang chủ</Link>
      </header>

      <main className={styles.main} id="noi-dung-chinh">
        <div className={styles.intro}>
          <p>Readiness check</p>
          <h1>Ba câu hỏi để biết Home Vision có phù hợp.</h1>
          <p>
            Không cần đăng nhập. Không yêu cầu địa chỉ, giấy tờ đất hoặc thông
            tin tài chính của gia đình.
          </p>
        </div>

        <ReadinessCheck />

        <aside className={styles.boundary} aria-labelledby="boundary-title">
          <h2 id="boundary-title">Phạm vi cần rõ trước khi bắt đầu</h2>
          <p>
            Home Vision hỗ trợ làm rõ nhu cầu và tạo concept để thảo luận. Không
            thay thế kiến trúc sư, kỹ sư hoặc hồ sơ thiết kế thi công.
          </p>
        </aside>
      </main>
    </div>
  );
}
