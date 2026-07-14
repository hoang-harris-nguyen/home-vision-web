import Image from "next/image";
import Link from "next/link";
import styles from "@/app/landing-sections.module.css";

export function FinalCtaSection() {
  return (
    <>
      <section className={styles.closingSection} id="bat-dau">
        <div className={styles.container}>
          <div className={styles.closingPanel}>
            <h2>Bắt đầu từ việc hiểu rõ điều gia đình bạn thực sự cần.</h2>
            <div>
              <Link className={styles.closingButton} href="/bat-dau">
                Bắt đầu Home DNA
              </Link>
              <p>Concept để thảo luận. Không phải bản vẽ thi công.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerGrid}`}>
          <Link href="/" aria-label="Trang chủ Home Vision">
            <Image
              className={styles.footerLogo}
              src="/brand/home-vision-logo-horizontal.svg"
              alt="Home Vision"
              width={300}
              height={94}
            />
          </Link>
          <nav aria-label="Điều hướng cuối trang">
            <a href="#cach-hoat-dong">Cách hoạt động</a>
            <a href="#vi-du">Brief mẫu</a>
            <Link href="/quyen-rieng-tu">Quyền riêng tư</Link>
            <Link href="/dieu-khoan">Điều khoản</Link>
          </nav>
          <p>© 2026 Home Vision. Chuẩn bị rõ trước khi thiết kế nhà.</p>
        </div>
      </footer>
    </>
  );
}
