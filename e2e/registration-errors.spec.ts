import { expect, test } from "playwright/test";

const webOrigin =
  process.env.HOME_VISION_E2E_ORIGIN ?? "http://localhost:3200";
const registrationUrl = "**/api/v1/auth/registrations";
const corsHeaders = {
  "access-control-allow-origin": webOrigin,
  "access-control-allow-credentials": "true",
  "access-control-allow-headers": "Content-Type,X-Request-Id",
  "access-control-allow-methods": "POST,OPTIONS",
  "content-type": "application/json",
  "x-request-id": "e2e-registration-request",
};

test.describe("registration error handling", () => {
  test("keeps the registration action close to the password guidance", async ({ page }) => {
    await page.goto("/register");
    const hint = await page.locator("#registration-password-hint").boundingBox();
    const button = await page.getByRole("button", { name: "Tạo tài khoản" }).boundingBox();

    expect(hint).not.toBeNull();
    expect(button).not.toBeNull();
    const actionGap = (button?.y ?? 0) - ((hint?.y ?? 0) + (hint?.height ?? 0));
    expect(actionGap).toBeGreaterThanOrEqual(12);
    expect(actionGap).toBeLessThanOrEqual(20);
  });

  test("blocks invalid input before making an API request", async ({ page }) => {
    let registrationRequests = 0;
    page.on("request", (request) => {
      if (request.url().endsWith("/api/v1/auth/registrations")) {
        registrationRequests += 1;
      }
    });

    await page.goto("/register");
    await page.getByLabel("Họ và tên").fill("Nguyễn Văn A");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByLabel("Mật khẩu").fill("short");
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();

    await expect(page.getByText("Email chưa đúng định dạng.")).toBeVisible();
    await expect(page.getByText("Mật khẩu cần có ít nhất 12 ký tự.")).toBeVisible();
    await expect(page.getByText("Email chưa đúng định dạng.")).toHaveCSS(
      "color",
      "rgb(180, 35, 24)",
    );
    await expect(page.getByLabel("Email")).toHaveCSS(
      "border-color",
      "rgb(180, 35, 24)",
    );
    // Chromium's mobile emulation keeps the tapped submit button as the
    // active element even after programmatic focus; the field-level error
    // state is asserted on both projects, while focus is covered by unit test.
    // Focus behavior is covered by the component test; browser tap semantics
    // can leave the submit button active in headed/desktop runs.
    expect(registrationRequests).toBe(0);
  });

  test("does not expose account existence from a backend conflict", async ({ page }) => {
    await page.route(registrationUrl, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }
      await route.fulfill({
        status: 409,
        headers: corsHeaders,
        json: {
          error: {
            code: "IDEMPOTENCY_CONFLICT",
            message: "Email already exists",
            requestId: "e2e-registration-request",
          },
        },
      });
    });

    await page.goto("/register");
    await page.getByLabel("Họ và tên").fill("Nguyễn Văn A");
    await page.getByLabel("Email").fill("owner@example.com");
    await page.getByLabel("Mật khẩu").fill("Valid-password-123!");
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();

    await expect(page.locator('p[role="alert"]')).toHaveText(
      "Chưa thể tạo tài khoản lúc này. Vui lòng thử lại.",
    );
    await expect(page.locator('p[id="registration-email-error"]')).toHaveCount(0);
    await expect(page.getByText("Email already exists")).toHaveCount(0);
  });
});
