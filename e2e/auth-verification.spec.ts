import { expect, test, type Page, type Route } from "playwright/test";

const webOrigin =
  process.env.HOME_VISION_E2E_ORIGIN ?? "http://localhost:3200";
const apiPattern = "**/api/v1/auth/**";
const verificationToken = "e2e-verification-secret";
const sessionBody = {
  account: {
    id: "00000000-0000-4000-8000-000000000001",
  email: "person@example.com",
  displayName: "Nguyễn Văn A",
    status: "ACTIVE",
  },
  expiresAt: "2026-07-24T00:00:00.000Z",
  csrfToken: "v1.e2e-csrf-token",
};

const corsHeaders = {
  "access-control-allow-origin": webOrigin,
  "access-control-allow-credentials": "true",
  "access-control-allow-headers": "Content-Type,X-Request-Id",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "content-type": "application/json",
  "x-request-id": "e2e-request-1",
};

function observeRuntime(page: Page, expectedHttpStatuses: number[] = []) {
  const consoleProblems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      const isExpectedAuthHttpError =
        message.location().url.includes("/api/v1/auth/") &&
        expectedHttpStatuses.some((status) =>
          message.text().includes(`status of ${status}`),
        );
      if (isExpectedAuthHttpError) return;
      consoleProblems.push(`${message.type()}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => consoleProblems.push(`pageerror: ${error.message}`));
  return consoleProblems;
}

async function fulfillCorsPreflight(route: Route): Promise<boolean> {
  if (route.request().method() !== "OPTIONS") return false;
  await route.fulfill({ status: 204, headers: corsHeaders });
  return true;
}

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
}

test.describe("email verification", () => {
  test("verifies once, removes the secret, and restores success after refresh", async ({
    page,
  }) => {
    const consoleProblems = observeRuntime(page);
    const observedRequests: Array<{ url: string; referer: string }> = [];
    let verificationCount = 0;
    let sessionCount = 0;
    let pageUrlWhenVerificationStarted = "";

    page.on("request", (request) => {
      observedRequests.push({
        url: request.url(),
        referer: request.headers()["referer"] ?? "",
      });
      if (request.url().endsWith("/api/v1/auth/email-verifications")) {
        pageUrlWhenVerificationStarted = page.url();
      }
    });
    await page.route(apiPattern, async (route) => {
      if (await fulfillCorsPreflight(route)) return;
      if (route.request().url().endsWith("/email-verifications")) {
        verificationCount += 1;
        await route.fulfill({ status: 200, headers: corsHeaders, json: sessionBody });
        return;
      }
      if (route.request().url().endsWith("/session")) {
        sessionCount += 1;
        await route.fulfill({ status: 200, headers: corsHeaders, json: sessionBody });
        return;
      }
      await route.abort();
    });

    await page.goto(`/verify-email#token=${verificationToken}`);
    await expect(page.getByRole("status")).toContainText("Email đã được xác minh");
    await expect(page).toHaveURL(`${webOrigin}/verify-email`);
    expect(pageUrlWhenVerificationStarted).toBe(
      `${webOrigin}/verify-email`,
    );
    expect(verificationCount).toBe(1);

    await page.reload();
    await expect(page.getByRole("status")).toContainText("Email đã được xác minh");
    expect(verificationCount).toBe(1);
    expect(sessionCount).toBe(1);

    const secretWasStored = await page.evaluate((secret) => {
      const containsSecret = (storage: Storage) =>
        Array.from({ length: storage.length }, (_, index) => {
          const key = storage.key(index) ?? "";
          return key.includes(secret) || (storage.getItem(key) ?? "").includes(secret);
        }).some(Boolean);
      return containsSecret(localStorage) || containsSecret(sessionStorage);
    }, verificationToken);
    expect(secretWasStored).toBe(false);
    expect(observedRequests.every(({ url, referer }) =>
      !url.includes(verificationToken) && !referer.includes(verificationToken),
    )).toBe(true);
    expect(consoleProblems.join("\n")).not.toContain(verificationToken);
    expect(consoleProblems).toEqual([]);
    await expectNoHorizontalOverflow(page);
  });

  test("shows one generic accessible error for an invalid token", async ({ page }) => {
    const consoleProblems = observeRuntime(page, [422]);
    await page.route(apiPattern, async (route) => {
      if (await fulfillCorsPreflight(route)) return;
      await route.fulfill({
        status: 422,
        headers: corsHeaders,
        json: {
          error: {
            code: "INVALID_OR_EXPIRED_AUTH_TOKEN",
            message: "Invalid or expired authentication token",
            requestId: "e2e-request-2",
          },
        },
      });
    });

    await page.goto("/verify-email#token=invalid-token");

    await expect(page.locator('p[role="alert"]')).toContainText(
      "không hợp lệ hoặc đã hết hạn",
    );
    await expect(page).toHaveURL(`${webOrigin}/verify-email`);
    expect(consoleProblems).toEqual([]);
    await expectNoHorizontalOverflow(page);
  });

  test("shows an accessible rate-limit state for 429", async ({ page }) => {
    const consoleProblems = observeRuntime(page, [429]);
    await page.route(apiPattern, async (route) => {
      if (await fulfillCorsPreflight(route)) return;
      await route.fulfill({
        status: 429,
        headers: corsHeaders,
        json: {
          error: {
            code: "AUTH_RATE_LIMITED",
            message: "Too many attempts",
            requestId: "e2e-request-3",
            details: { retryAfterSeconds: 60 },
          },
        },
      });
    });

    await page.goto("/verify-email#token=rate-limited-token");

    await expect(page.locator('p[role="alert"]')).toContainText("quá nhiều lần");
    await expect(page).toHaveURL(`${webOrigin}/verify-email`);
    expect(consoleProblems).toEqual([]);
    await expectNoHorizontalOverflow(page);
  });

  test("resends verification without revealing whether an account exists", async ({ page }) => {
    let resendCount = 0;
    await page.route(apiPattern, async (route) => {
      if (await fulfillCorsPreflight(route)) return;
      if (route.request().url().endsWith("/email-verifications")) {
        await route.fulfill({
          status: 422,
          headers: corsHeaders,
          json: {
            error: {
              code: "INVALID_OR_EXPIRED_AUTH_TOKEN",
              message: "Invalid or expired authentication token",
              requestId: "e2e-resend-request",
            },
          },
        });
        return;
      }
      if (route.request().url().endsWith("/email-verification-requests")) {
        resendCount += 1;
        await route.fulfill({
          status: 202,
          headers: corsHeaders,
          json: { accepted: true },
        });
        return;
      }
      await route.abort();
    });

    await page.goto("/verify-email#token=expired-token");
    await expect(page.locator('p[role="alert"]')).toContainText("không hợp lệ hoặc đã hết hạn");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("owner@example.com");
    await page.getByRole("button", { name: "Gửi lại email xác minh" }).click();
    await expect(page.getByRole("status")).toContainText("một liên kết mới đã được gửi");
    expect(resendCount).toBe(1);
  });
});
