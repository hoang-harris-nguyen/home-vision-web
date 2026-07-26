import { expect, test } from "playwright/test";

test.describe("appearance preferences", () => {
  test("renders one appearance control group in the readiness header", async ({
    page,
  }) => {
    await page.goto("/get-started");

    await expect(
      page.getByRole("button", { name: "Chuyển sang giao diện tối" }),
    ).toHaveCount(1);
    await expect(
      page.getByRole("button", { name: "Switch to English" }),
    ).toHaveCount(1);
  });

  test("uses the selected language while the session is loading", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem("home-vision-locale", "en");
    });
    await page.route("**/api/v1/auth/session", async () => {
      await new Promise(() => undefined);
    });
    await page.goto("/get-started");

    await expect(page.locator('[role="status"]', { hasText: "Checking your session…" })).toHaveCount(1);
    await expect(page.locator('[role="status"]', { hasText: "Đang kiểm tra phiên" })).toHaveCount(0);
  });

  test("persists language and theme without changing the current route", async ({
    page,
  }) => {
    await page.goto("/get-started?source=e2e");

    const originalUrl = page.url();
    await page.getByRole("button", { name: "Switch to English" }).click();

    await expect(
      page.getByRole("button", { name: "Chuyển sang tiếng Việt" }),
    ).toBeVisible();
    expect(page.url()).toBe(originalUrl);
    expect(
      await page.evaluate(() => localStorage.getItem("home-vision-locale")),
    ).toBe("en");

    await page.getByRole("button", { name: "Switch to dark mode" }).click();

    expect(page.url()).toBe(originalUrl);
    expect(
      await page.evaluate(() => ({
        stored: localStorage.getItem("home-vision-theme"),
        applied: document.documentElement.dataset.theme,
      })),
    ).toEqual({ stored: "dark", applied: "dark" });

    await page.reload();
    await expect(
      page.getByRole("button", { name: "Chuyển sang tiếng Việt" }),
    ).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(
      "dark",
    );
  });

  test("localizes the login screen without exposing a technical auth path", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Switch to English" }).click();

    await expect(
      page.getByRole("heading", { name: "Sign in to Home Vision." }),
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/login");
    expect(
      await page.evaluate(() => localStorage.getItem("home-vision-locale")),
    ).toBe("en");
  });

  test("localizes registration and password reset screens", async ({ page }) => {
    await page.goto("/register");
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(
      page.getByRole("heading", {
        name: "Keep your family's home-planning journey in one place.",
      }),
    ).toBeVisible();
    await expect(page.getByLabel("Full name")).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/register");

    await page.goto("/reset-password");
    await expect(
      page.getByRole("heading", { name: "Get a password reset link." }),
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/reset-password");
  });
});
