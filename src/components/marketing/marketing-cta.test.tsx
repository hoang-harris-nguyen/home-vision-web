import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FinalCtaSection } from "./final-cta-section";
import { HeroSection } from "./hero-section";
import { MarketingHeader } from "./marketing-header";

describe("landing primary CTA", () => {
  it("uses the accepted label and links every placement to readiness", () => {
    render(
      <>
        <MarketingHeader />
        <HeroSection />
        <FinalCtaSection />
      </>,
    );

    const ctas = screen.getAllByRole("link", {
      name: "Bắt đầu Home DNA miễn phí",
    });

    expect(ctas).toHaveLength(3);
    for (const cta of ctas) {
      expect(cta.getAttribute("href")).toBe("/bat-dau");
    }
  });
});
