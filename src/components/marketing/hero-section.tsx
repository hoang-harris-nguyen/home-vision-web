import Image from "next/image";
import Link from "next/link";
import styles from "@/app/landing.module.css";

export function HeroSection() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            Dành cho gia đình chuẩn bị xây nhà phố
          </p>
          <h1 id="hero-title">Hiểu rõ trước khi thiết kế nhà.</h1>
          <p className={styles.heroLead}>
            Giúp gia đình thống nhất nhu cầu và chuẩn bị concept để trao đổi rõ
            ràng với kiến trúc sư.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryButton} href="/bat-dau">
              Bắt đầu Home DNA miễn phí
            </Link>
            <a className={styles.secondaryLink} href="#vi-du">
              Xem brief mẫu
            </a>
          </div>
        </div>

        <figure className={styles.heroProof}>
          <div className={styles.productFrame}>
            <Image
              className={styles.heroImage}
              src="/images/home-vision-brief-nhu-cau-nha-pho.png"
              alt="Home Vision Brief minh họa cho gia đình chuẩn bị xây nhà phố, gồm Home DNA, gợi ý có giải thích, điểm cần làm rõ và concept bố trí sơ bộ"
              width={1536}
              height={1024}
              sizes="(max-width: 767px) 100vw, 48vw"
              preload
            />
          </div>
          <figcaption>
            Brief mẫu từ dữ liệu minh họa. Concept để thảo luận, không phải bản
            vẽ thi công.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
