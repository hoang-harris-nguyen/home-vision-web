import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { getMarketingCopy } from "@/content/marketing-copy";
import { HeroSection } from "./hero-section";
import { ProofSection } from "./proof-section";

const briefAlt =
  "Mô hình nhà phố cùng các nhóm ưu tiên, lớp zoning và phương án khối sơ bộ trong brief trước thiết kế";
const heroAlt =
  "Mô hình nhà phố cùng các lớp nhu cầu, zoning và vật liệu được sắp xếp để làm rõ concept trước thiết kế";

describe("landing product proof visuals", () => {
  afterEach(cleanup);

  it("uses mission-focused architectural visuals instead of interface screenshots", () => {
    const copy = getMarketingCopy("vi");

    render(
      <>
        <HeroSection locale="vi" copy={copy} />
        <ProofSection copy={copy} />
      </>,
    );

    expect(
      screen.getByRole("img", { name: heroAlt }).getAttribute("src"),
    ).toContain("lam-ro-nhu-cau-truoc-thiet-ke-nha-pho-v2.webp");
    expect(
      screen.getByRole("img", { name: briefAlt }).getAttribute("src"),
    ).toContain("home-vision-brief-lam-ro-nhu-cau-v2.webp");
  });
});
