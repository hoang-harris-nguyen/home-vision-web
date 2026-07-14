import styles from "@/app/landing-sections.module.css";

const changeDetails = [
  ["Phần thay đổi", "Vùng tủ và khu vực thao tác trong bếp"],
  ["Phần giữ nguyên", "Vị trí bếp, phòng ăn và lối đi chính"],
  ["Điểm đánh đổi", "Diện tích mặt bàn có thể giảm nhẹ"],
  ["Trước khi cập nhật", "Bạn xem tác động và xác nhận lựa chọn"],
];

export function ChangeSection() {
  return (
    <section className={styles.section} aria-labelledby="change-title">
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="change-title">Thấy phần thay đổi trước khi đổi concept.</h2>
          <p>
            Khi gia đình muốn điều chỉnh một chi tiết, Home Vision tách rõ phần
            sẽ thay đổi, phần được giữ nguyên và điểm đánh đổi cần cân nhắc trước
            khi tạo phiên bản tiếp theo.
          </p>
        </div>

        <div className={styles.changeObject}>
          <div className={styles.changeRequest}>
            <p>Yêu cầu của gia đình</p>
            <blockquote>“Mình muốn có thêm chỗ lưu trữ trong bếp.”</blockquote>
            <small>
              Ví dụ minh họa cách một yêu cầu được chuyển thành quyết định có
              thể kiểm tra.
            </small>
          </div>
          <dl className={styles.changeDetails}>
            {changeDetails.map(([term, description]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
