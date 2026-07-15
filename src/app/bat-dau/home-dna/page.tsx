import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HomeDnaFlow } from "@/components/onboarding/home-dna-flow";
import { AppearanceControls } from "@/components/ui/appearance-controls";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Làm rõ nhu cầu gia đình | Home Vision",
  description:
    "Từng bước biến cách gia đình sống, các ưu tiên và thông tin khu đất thành một Home DNA có thể kiểm tra và điều chỉnh.",
  robots: { index: false, follow: false },
};

export default function HomeDnaPage() {
  return (
    <div className={styles.pageShell}>
      <a className={styles.skipLink} href="#main-content">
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
        <div className={styles.headerActions}>
          <AppearanceControls locale="vi" alternateHref="/en/get-started" />
          <Link href="/bat-dau">Kiểm tra ban đầu</Link>
        </div>
      </header>

      <main className={styles.main} id="main-content">
        <div className={styles.intro}>
          <p>Home DNA</p>
          <h1>Làm rõ điều gia đình bạn thực sự cần.</h1>
          <p>
            Không cần biết thuật ngữ kiến trúc. Mỗi chặng trả lại điều Home Vision
            đang hiểu để bạn sửa trước khi tạo concept.
          </p>
        </div>

        <HomeDnaFlow />

        <aside className={styles.boundary} aria-labelledby="home-dna-boundary">
          <h2 id="home-dna-boundary">Dữ liệu và phạm vi</h2>
          <p>
            Prototype không hỏi địa chỉ chính xác, giấy tờ đất, thu nhập hoặc tên
            thành viên. Kết quả là concept để thảo luận, không phải bản vẽ thi công.
          </p>
        </aside>
      </main>
    </div>
  );
}
