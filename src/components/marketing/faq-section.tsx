import styles from "@/app/landing-sections.module.css";

export const faqItems = [
  {
    question: "Home Vision có thay thế kiến trúc sư không?",
    answer:
      "Không. Home Vision giúp gia đình làm rõ nhu cầu và chuẩn bị concept để trao đổi. Kiến trúc sư và kỹ sư vẫn chịu trách nhiệm kiểm tra khu đất, quy chuẩn, kết cấu, kỹ thuật và hồ sơ thi công.",
  },
  {
    question: "Tôi chưa có đất thì có sử dụng được không?",
    answer:
      "Có. Bạn có thể bắt đầu từ thành viên, thói quen và mức ưu tiên. Home Vision tạo hồ sơ tiêu chí khu đất và concept không phụ thuộc một lô đất cụ thể, với các giả định được ghi rõ.",
  },
  {
    question: "Concept có thể dùng để thi công không?",
    answer:
      "Không. Concept là tài liệu định hướng để thảo luận. Trước khi xây dựng, dự án cần hồ sơ thiết kế kỹ thuật, kiểm tra pháp lý và xác nhận của các chuyên gia phù hợp.",
  },
  {
    question: "Home Vision khác ChatGPT hoặc ảnh Pinterest thế nào?",
    answer:
      "Ảnh tham khảo giúp nói về phong cách, còn công cụ trò chuyện chung có thể tóm tắt ý tưởng. Home Vision tập trung lưu nhu cầu có cấu trúc, chỉ ra điểm chưa thống nhất, giải thích căn cứ của từng gợi ý và giữ lại quyết định qua các lần thay đổi.",
  },
  {
    question: "Tôi cần chuẩn bị thông tin gì?",
    answer:
      "Bạn chỉ cần bắt đầu bằng số thành viên, cách sinh hoạt, không gian mong muốn và điều gia đình ưu tiên. Nếu đã có đất, bạn có thể thêm kích thước ước lượng và đặc điểm đường vào.",
  },
  {
    question: "Dữ liệu gia đình và khu đất được xử lý thế nào?",
    answer:
      "Phiên bản đầu không yêu cầu địa chỉ chính xác, giấy tờ đất, thu nhập chính xác hoặc ảnh thành viên. Bạn có thể xem, xuất và yêu cầu xóa dữ liệu dự án. Dữ liệu không dùng để huấn luyện theo mặc định.",
  },
  {
    question: "Gói khám phá miễn phí bao gồm những gì?",
    answer:
      "Bạn có thể bắt đầu Home DNA, xem mức ưu tiên, một gợi ý được giải thích, một điểm còn mâu thuẫn hoặc thiếu thông tin và concept đầu tiên để đánh giá mức độ phù hợp.",
  },
  {
    question: "Hiện Home Vision hỗ trợ loại nhà nào?",
    answer:
      "Giai đoạn đầu tập trung vào gia đình chuẩn bị xây nhà phố. Biệt thự, căn hộ, cải tạo, công trình thương mại và dự án cần bản vẽ kỹ thuật chưa nằm trong phạm vi hỗ trợ.",
  },
];

export function FaqSection() {
  return (
    <section
      className={styles.section}
      id="cau-hoi"
      aria-labelledby="faq-title"
    >
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="faq-title">Những câu hỏi cần rõ trước khi bắt đầu.</h2>
          <p>
            Các câu trả lời dưới đây giúp bạn xác định Home Vision phù hợp ở giai
            đoạn nào và đâu là phần vẫn cần kiến trúc sư hoặc kỹ sư kiểm tra.
          </p>
        </div>
        <div className={styles.faqList}>
          {faqItems.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
