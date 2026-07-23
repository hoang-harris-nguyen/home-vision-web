import { expect, test, type Route } from "playwright/test";

const webOrigin =
  process.env.HOME_VISION_E2E_ORIGIN ?? "http://localhost:3200";
const authApi = "**/api/v1/auth/**";
const corsHeaders = {
  "access-control-allow-origin": webOrigin,
  "access-control-allow-credentials": "true",
  "access-control-allow-headers": "Content-Type,X-Request-Id,X-CSRF-Token",
  "access-control-allow-methods": "DELETE,POST,OPTIONS",
  "content-type": "application/json",
  "x-request-id": "e2e-auth-request",
};

async function routeJson(route: Route, status: number, json: unknown) {
  await route.fulfill({ status, headers: corsHeaders, json });
}

test.describe("auth API integration", () => {
  test("keeps login and registration panels aligned", async ({ page }) => {
    await page.goto("/register");
    const registrationContext = await page.locator("main > section").first().boundingBox();
    const registrationForm = await page.locator("main > section").nth(1).boundingBox();

    await page.goto("/login");
    const loginContext = await page.locator("main > section").first().boundingBox();
    const loginForm = await page.locator("main > section").nth(1).boundingBox();

    expect(registrationContext).not.toBeNull();
    expect(registrationForm).not.toBeNull();
    expect(loginContext).not.toBeNull();
    expect(loginForm).not.toBeNull();
    expect(Math.abs((registrationContext?.y ?? 0) - (loginContext?.y ?? 0))).toBeLessThanOrEqual(4);
    expect(Math.abs((registrationForm?.y ?? 0) - (loginForm?.y ?? 0))).toBeLessThanOrEqual(4);
  });

  test("logs in through the API and redirects without exposing credentials", async ({ page }) => {
    let requestBody: Record<string, unknown> | undefined;
    const consoleProblems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") {
        consoleProblems.push(message.text());
      }
    });
    await page.route(authApi, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }
      if (route.request().url().endsWith("/sessions")) {
        requestBody = route.request().postDataJSON() as Record<string, unknown>;
        await routeJson(route, 200, {
          account: {
            id: "00000000-0000-4000-8000-000000000001",
            email: "owner@example.com",
            displayName: "Nguyễn Văn A",
            status: "ACTIVE",
          },
          expiresAt: "2026-07-24T00:00:00.000Z",
          csrfToken: "csrf-only-in-memory",
        });
        return;
      }
      if (
        route.request().url().endsWith("/session") &&
        route.request().method() === "GET"
      ) {
        await routeJson(route, 200, {
          account: {
            id: "00000000-0000-4000-8000-000000000001",
            email: "owner@example.com",
            displayName: "Nguyễn Văn A",
            status: "ACTIVE",
          },
          expiresAt: "2026-07-24T00:00:00.000Z",
          csrfToken: "csrf-only-in-memory",
        });
        return;
      }
      await route.abort();
    });
    await page.route("**/api/v1/projects**", async (route) => {
      await routeJson(route, 200, {
        items: [],
        pageInfo: { itemCount: 0, hasNextPage: false, nextCursor: null },
      });
    });

    await page.goto("/login");
    await page.getByLabel("Email").fill("owner@example.com");
    await page.getByLabel("Mật khẩu").fill("Valid-password-123!");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page).toHaveURL(/\/console$/);
    expect(requestBody).toEqual({
      email: "owner@example.com",
      password: "Valid-password-123!",
    });
    expect(consoleProblems).toEqual([]);
  });

  test("shows the signed-in account and logs out through the session API", async ({ page }) => {
    let logoutRequest = false;
    await page.route(authApi, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }
      if (route.request().url().endsWith("/session") && route.request().method() === "GET") {
        await routeJson(route, 200, {
          account: {
            id: "00000000-0000-4000-8000-000000000001",
            email: "owner@example.com",
            displayName: "Nguyễn Văn A",
            status: "ACTIVE",
          },
          expiresAt: "2026-07-24T00:00:00.000Z",
          csrfToken: "csrf-only-in-memory",
        });
        return;
      }
      if (route.request().url().endsWith("/session") && route.request().method() === "DELETE") {
        logoutRequest = true;
        await routeJson(route, 200, { ended: true });
        return;
      }
      await route.abort();
    });

    await page.goto("/get-started");
    await expect(page.getByRole("status")).toContainText("Nguyễn Văn A");
    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await expect(page.getByRole("status")).toContainText("Chưa đăng nhập");
    await expect(page.getByRole("link", { name: "Đăng nhập" })).toBeVisible();
    expect(logoutRequest).toBe(true);
  });

  test("maps login failure and reset request to safe accessible states", async ({ page }) => {
    await page.route(authApi, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }
      if (route.request().url().endsWith("/sessions")) {
        await routeJson(route, 401, {
          error: {
            code: "INVALID_CREDENTIALS",
            message: "Invalid credentials",
            requestId: "e2e-auth-request",
          },
        });
        return;
      }
      if (route.request().url().endsWith("/password-reset-requests")) {
        await routeJson(route, 202, { accepted: true });
        return;
      }
      await route.abort();
    });

    await page.goto("/login");
    await page.getByLabel("Email").fill("owner@example.com");
    await page.getByLabel("Mật khẩu").fill("wrong-password");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page.locator('p[role="alert"]')).toHaveText("Email hoặc mật khẩu chưa đúng.");
    await page.getByRole("link", { name: "Quên mật khẩu?" }).click();
    await expect(page).toHaveURL(/\/reset-password$/);
    await page.getByLabel("Email").fill("owner@example.com");
    await page.getByRole("button", { name: "Gửi liên kết đặt lại" }).click();
    await expect(page.getByRole("status")).toContainText("liên kết đặt lại đã được gửi");
  });

  test("consumes reset token from a fragment and never keeps it in the URL", async ({ page }) => {
    const token = "opaque-reset-token-for-e2e";
    let requestBody: Record<string, unknown> | undefined;
    await page.route(authApi, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }
      if (route.request().url().endsWith("/password-resets")) {
        requestBody = route.request().postDataJSON() as Record<string, unknown>;
        await routeJson(route, 200, { completed: true, sessionsRevoked: true });
        return;
      }
      await route.abort();
    });

    await page.goto(`/reset-password#token=${token}`);
    await expect(page).toHaveURL(`${webOrigin}/reset-password`);
    await page.getByLabel("Mật khẩu mới").fill("New-password-456!");
    await page.getByRole("button", { name: "Đặt lại mật khẩu" }).click();
    await expect(page.getByRole("status")).toContainText("Mật khẩu đã được cập nhật");
    expect(requestBody).toEqual({ token, newPassword: "New-password-456!" });
    expect(page.url()).not.toContain(token);
  });
});
