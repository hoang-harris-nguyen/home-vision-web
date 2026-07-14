import { ImageResponse } from "next/og";

export const alt =
  "Home Vision, hiểu rõ nhu cầu trước khi bắt đầu thiết kế nhà";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#e9e8e4",
        color: "#121310",
        padding: "64px 72px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: "0.04em",
        }}
      >
        <span>HOME VISION</span>
        <span style={{ fontSize: 15, fontWeight: 400 }}>
          Clarity before design
        </span>
      </div>
      <div
        style={{
          display: "flex",
          maxWidth: 940,
          fontSize: 82,
          fontWeight: 600,
          letterSpacing: "-0.055em",
          lineHeight: 1.03,
        }}
      >
        Hiểu rõ trước khi thiết kế nhà.
      </div>
      <div
        style={{
          display: "flex",
          borderTop: "1px solid #aaa9a3",
          paddingTop: 22,
          fontSize: 18,
          justifyContent: "space-between",
        }}
      >
        <span>Concept để thảo luận. Không phải bản vẽ thi công.</span>
        <span>homevision.vn</span>
      </div>
    </div>,
    size,
  );
}
