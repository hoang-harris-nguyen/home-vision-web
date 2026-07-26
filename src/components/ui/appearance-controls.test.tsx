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
    render(<AppearanceControls locale="vi" />);

    fireEvent.click(
      screen.getByRole("button", { name: "Chuyển sang giao diện tối" }),
    );

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("home-vision-theme")).toBe("dark");
  });

  it("persists language without navigating away", () => {
    window.history.pushState({}, "", "/get-started?step=2");
    render(<AppearanceControls locale="vi" />);

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to English" }),
    );

    expect(window.location.pathname).toBe("/get-started");
    expect(window.location.search).toBe("?step=2");
    expect(localStorage.getItem("home-vision-locale")).toBe("en");
  });
});
