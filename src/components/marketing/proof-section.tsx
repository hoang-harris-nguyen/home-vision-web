import Image from "next/image";
import styles from "@/app/landing-sections.module.css";

const proofItems = [
  "Tóm tắt nhu cầu và ưu tiên của gia đình",
  "Recommendation có căn cứ, lợi ích và trade-off",
  "Điểm còn mâu thuẫn hoặc thiếu thông tin",
  "Concept bố trí và moodboard để cùng thảo luận",
];

export function ProofSection() {
  return (
    <section
      className={`${styles.section} ${styles.paperSection}`}
      id="vi-du"
      aria-labelledby="proof-title"
    >
      <div className={`${styles.container} ${styles.proofGrid}`}>
        <div className={styles.proofCopy}>
          <p className={styles.eyebrow}>Brief mẫu</p>
          <h2 id="proof-title">Một Home Vision Brief gồm những gì?</h2>
          <p>
            Brief là tài liệu concept giúp gia đình và chuyên gia cùng nhìn vào
            một bộ nhu cầu, giả định và quyết định. Nó hỗ trợ trao đổi trước khi
            bước vào thiết kế kỹ thuật.
          </p>
          <ul>
            {proofItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className={styles.syntheticNote}>
            Nội dung trong brief mẫu là dữ liệu minh họa, không phải dự án thật.
          </p>
        </div>
        <figure className={styles.proofMedia}>
          <Image
            src="/images/home-vision-brief-review.png"
            alt="Brief mẫu gồm hình ảnh nhà phố, tóm tắt nhu cầu, gợi ý khu đất, concept bố trí và moodboard"
            width={1536}
            height={1024}
            sizes="(max-width: 767px) 100vw, 62vw"
          />
          <figcaption>
            Kết quả mang tính định hướng để thảo luận và cần chuyên gia kiểm tra.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
