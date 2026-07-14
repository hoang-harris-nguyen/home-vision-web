import Image from "next/image";
import Link from "next/link";
import styles from "@/app/landing.module.css";

export function MarketingHeader() {
  return (
    <header className={styles.siteHeader}>
      <a className={styles.skipLink} href="#noi-dung-chinh">
        Đi tới nội dung chính
      </a>
      <div className={styles.headerInner}>
        <Link className={styles.brandLink} href="/" aria-label="Home Vision">
          <Image
            className={styles.brandLogo}
            src="/brand/home-vision-logo-horizontal.svg"
            alt="Home Vision"
            width={300}
            height={94}
          />
        </Link>
        <nav className={styles.mainNav} aria-label="Điều hướng chính">
          <a href="#cach-hoat-dong">Cách hoạt động</a>
          <a href="#vi-du">Brief mẫu</a>
          <a href="#cau-hoi">Câu hỏi</a>
        </nav>
        <Link className={styles.headerCta} href="/bat-dau">
          Bắt đầu Home DNA miễn phí
        </Link>
      </div>
    </header>
  );
}
