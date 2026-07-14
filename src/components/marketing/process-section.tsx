import styles from "@/app/landing-sections.module.css";

const processItems = [
  {
    title: "Chia sẻ cách gia đình đang sống",
    body: "Ghi lại thành viên, thói quen, số phòng, ưu tiên, tình trạng khu đất và ảnh tham khảo nếu có.",
  },
  {
    title: "Nhìn rõ điều quan trọng",
    body: "Home DNA nhóm các nhu cầu, chỉ ra điểm còn mâu thuẫn và giải thích căn cứ của từng recommendation.",
  },
  {
    title: "Mang concept đi thảo luận",
    body: "Brief tổng hợp nhu cầu, giả định và trade-off để gia đình trao đổi rõ ràng hơn với kiến trúc sư.",
  },
];

export function ProcessSection() {
  return (
    <section
      className={`${styles.section} ${styles.paperSection}`}
      id="cach-hoat-dong"
      aria-labelledby="process-title"
    >
      <div className={`${styles.container} ${styles.processGrid}`}>
        <div className={styles.processStatement}>
          <h2 id="process-title">
            Cách Home Vision giúp xác định nhu cầu xây nhà
          </h2>
          <p>
            Một cuộc tư vấn có cấu trúc, không phải một prompt trống. Mỗi câu
            trả lời được giữ lại để bạn hiểu concept hình thành từ đâu.
          </p>
        </div>
        <ol className={styles.processList}>
          {processItems.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
