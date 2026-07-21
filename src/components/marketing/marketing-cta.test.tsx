import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getMarketingCopy } from "@/i18n/marketing-copy";
import { FinalCtaSection } from "./final-cta-section";
import { HeroSection } from "./hero-section";
import { MarketingHeader } from "./marketing-header";

describe("landing primary CTA", () => {
  it("uses the accepted label and links every placement to readiness", () => {
    const copy = getMarketingCopy("vi");

    render(
      <>
        <MarketingHeader locale="vi" copy={copy} />
        <HeroSection locale="vi" copy={copy} />
        <FinalCtaSection locale="vi" copy={copy} />
      </>,
    );

    const ctas = screen.getAllByRole("link", {
      name: "Bắt đầu Home DNA miễn phí",
    });

    expect(ctas).toHaveLength(3);
    for (const cta of ctas) {
      expect(cta.getAttribute("href")).toBe("/get-started");
    }
    expect(screen.getByRole("link", { name: "Mở console" }).getAttribute("href")).toBe(
      "/console",
    );
  });

  it("links English calls to action to the English readiness check", () => {
    const copy = getMarketingCopy("en");

    render(<HeroSection locale="en" copy={copy} />);

    expect(screen.getByRole("link", { name: copy.nav.cta })).toHaveProperty(
      "pathname",
      "/en/get-started",
    );
  });
});
