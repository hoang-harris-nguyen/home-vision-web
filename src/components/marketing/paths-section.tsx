import Image from "next/image";
import styles from "@/app/landing-sections.module.css";

export function PathsSection() {
  return (
    <section className={styles.section} aria-labelledby="paths-title">
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="paths-title">
            Đã có đất hay chưa có đất, bạn vẫn có thể bắt đầu đúng chỗ.
          </h2>
          <p>
            Home Vision tách hai lộ trình để concept phản ánh đúng mức thông tin
            gia đình đang có, không biến giả định thành kết luận kỹ thuật.
          </p>
        </div>

        <div className={styles.pathGrid}>
          <article className={styles.pathKnown}>
            <div className={styles.pathCopy}>
              <h3>Đã có đất</h3>
              <p>
                Nhập kích thước ước lượng, hướng tiếp cận và đặc điểm đường vào.
                Concept sẽ ghi rõ dữ liệu nào do bạn cung cấp và điểm nào cần
                kiến trúc sư kiểm tra.
              </p>
            </div>
            <div className={styles.pathMedia}>
              <Image
                src="/images/home-vision-guided-intake.png"
                alt="Màn hình Home Vision cho phép chọn đã có đất hoặc đang tìm đất"
                width={1536}
                height={1024}
                sizes="(max-width: 767px) 100vw, 52vw"
              />
            </div>
          </article>

          <article className={styles.pathUnknown}>
            <div className={styles.pathCopy}>
              <h3>Chưa có đất</h3>
              <p>
                Bắt đầu từ nhu cầu sống và khoảng không gian mong muốn. Kết quả
                là hồ sơ tiêu chí khu đất để tham khảo, không phải lời khuyên mua
                một lô đất cụ thể.
              </p>
            </div>
            <div className={styles.pathMedia}>
              <Image
                src="/images/home-vision-land-profile.png"
                alt="Màn hình Home Vision ghi nhận kích thước và đặc điểm lô đất"
                width={1536}
                height={1024}
                sizes="(max-width: 767px) 100vw, 40vw"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
