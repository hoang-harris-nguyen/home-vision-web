import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppearanceControls } from "./appearance-controls";

describe("AppearanceControls", () => {
  afterEach(cleanup);

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.theme = "light";
  });

  it("toggles and persists the explicit theme", () => {
    render(<AppearanceControls locale="vi" alternateHref="/en" />);

    fireEvent.click(
      screen.getByRole("button", { name: "Chuyển sang giao diện tối" }),
    );

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("home-vision-theme")).toBe("dark");
  });

  it("exposes the alternate language as a real link", () => {
    render(<AppearanceControls locale="en" alternateHref="/" />);

    const link = screen.getByRole("link", {
      name: "Chuyển sang tiếng Việt",
    });
    expect(link).toHaveProperty("pathname", "/");
    expect(link.getAttribute("hreflang")).toBe("vi");
  });
});
