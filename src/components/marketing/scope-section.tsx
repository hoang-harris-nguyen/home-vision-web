import styles from "@/app/landing-sections.module.css";

const explorerItems = [
  {
    title: "Home DNA và mức ưu tiên",
    body: "Một bản tổng hợp điều gia đình cần, muốn và sẵn sàng đánh đổi.",
  },
  {
    title: "Gợi ý có giải thích",
    body: "Mỗi gợi ý đi cùng căn cứ, lợi ích và điểm cần cân nhắc.",
  },
  {
    title: "Điểm chưa thống nhất",
    body: "Nhìn thấy một điểm chưa thống nhất hoặc thông tin còn thiếu trước khi thiết kế.",
  },
  {
    title: "Concept đầu tiên",
    body: "Một tài liệu định hướng để gia đình bắt đầu trao đổi với kiến trúc sư.",
  },
];

const boundaries = [
  "Không thay thế kiến trúc sư hoặc kỹ sư.",
  "Không tạo bản vẽ kỹ thuật hay bản vẽ thi công.",
  "Không yêu cầu địa chỉ chính xác hoặc giấy tờ đất trong phiên bản đầu.",
  "Bạn có thể xem, xuất và yêu cầu xóa dữ liệu dự án.",
  "Dữ liệu không được dùng để huấn luyện theo mặc định.",
];

export function ScopeSection() {
  return (
    <section
      className={`${styles.section} ${styles.paperSection}`}
      id="pham-vi"
      aria-labelledby="scope-title"
    >
      <div className={`${styles.container} ${styles.scopeGrid}`}>
        <div className={styles.explorerPanel}>
          <div>
            <h2 id="scope-title">Bắt đầu miễn phí để biết điều gì cần làm rõ.</h2>
            <p>
              Gói khám phá miễn phí (Free Explorer) tập trung vào những quyết
              định đầu tiên, đủ để gia đình nhận ra Home Vision có phù hợp với
              dự án của mình hay không.
            </p>
          </div>
          <div className={styles.explorerGrid}>
            {explorerItems.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>

        <aside className={styles.boundaryPanel} aria-labelledby="boundary-title">
          <div>
            <h2 id="boundary-title">Rõ giới hạn cũng là một phần của sự tin cậy.</h2>
            <p>
              Home Vision hỗ trợ giai đoạn chuẩn bị nhu cầu. Các quyết định kỹ
              thuật vẫn cần chuyên gia có chuyên môn và hiểu khu đất thực tế.
            </p>
          </div>
          <ul>
            {boundaries.map((boundary) => (
              <li key={boundary}>{boundary}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
