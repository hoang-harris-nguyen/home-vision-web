import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HeroSection } from "./hero-section";
import { ProofSection } from "./proof-section";

const briefAlt =
  "Home Vision Brief minh họa cho gia đình chuẩn bị xây nhà phố, gồm Home DNA, gợi ý có giải thích, điểm cần làm rõ và concept bố trí sơ bộ";

describe("landing product proof visuals", () => {
  afterEach(cleanup);

  it("uses the approved, search-relevant Home Vision Brief visual", () => {
    render(
      <>
        <HeroSection />
        <ProofSection />
      </>,
    );

    const images = screen.getAllByRole("img", { name: briefAlt });

    expect(images).toHaveLength(2);
    for (const image of images) {
      expect(image.getAttribute("src")).toContain(
        "home-vision-brief-nhu-cau-nha-pho.png",
      );
    }
  });
});
