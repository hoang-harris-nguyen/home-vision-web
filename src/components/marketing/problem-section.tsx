import styles from "@/app/landing-sections.module.css";

const tensions = [
  {
    title: "Mỗi người hình dung một ngôi nhà khác nhau",
    body: "Một người ưu tiên bếp rộng, người khác cần phòng riêng hoặc sân thoáng. Nếu chưa nói rõ, các mong muốn dễ bị hiểu là đã thống nhất.",
  },
  {
    title: "Ảnh đẹp chưa nói hết nhu cầu",
    body: "Ảnh tham khảo cho thấy gu thẩm mỹ, nhưng không thể hiện đầy đủ thói quen, ngân sách, khu đất và điều gia đình sẵn sàng đánh đổi.",
  },
  {
    title: "Thay đổi nhỏ có thể kéo theo nhiều quyết định",
    body: "Thêm lưu trữ, đổi vị trí phòng hoặc tăng ánh sáng đều có thể ảnh hưởng đến lối đi, diện tích và những ưu tiên đã chốt trước đó.",
  },
];

export function ProblemSection() {
  return (
    <section className={styles.section} aria-labelledby="problem-title">
      <div className={styles.container}>
        <div className={styles.introStack}>
          <h2 id="problem-title">
            Trước khi thiết kế nhà, gia đình cần thống nhất điều gì?
          </h2>
          <p>
            Lần đầu xây nhà thường bắt đầu bằng nhiều ý tưởng rời rạc. Điều cần
            làm rõ trước tiên là nhu cầu sống, mức ưu tiên, giới hạn và những
            điểm chưa thống nhất giữa các thành viên.
          </p>
        </div>
        <div className={styles.tensionList}>
          {tensions.map((tension) => (
            <article className={styles.tensionRow} key={tension.title}>
              <h3>{tension.title}</h3>
              <p>{tension.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
