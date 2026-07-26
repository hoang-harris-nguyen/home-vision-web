import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getMarketingCopy } from "@/i18n/marketing-copy";
import { MarketingPage } from "./marketing-page";

describe("MarketingPage locale preference", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/?source=header");
  });

  afterEach(cleanup);

  it("changes the rendered language without changing the route", () => {
    render(<MarketingPage locale="vi" />);

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to English" }),
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: getMarketingCopy("en").hero.title,
      }),
    ).toBeDefined();
    expect(window.location.pathname).toBe("/");
    expect(window.location.search).toBe("?source=header");
    expect(localStorage.getItem("home-vision-locale")).toBe("en");
  });
});
