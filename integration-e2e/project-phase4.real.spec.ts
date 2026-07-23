import { expect, test, type Page, type TestInfo } from "playwright/test";

const password = "Valid-password-123!";

type Decision = "CONFIRMED" | "PAUSED";

const fixtures = {
  "desktop-chromium": {
    CONFIRMED: {
      email: "project-owner-a@example.com",
      projectName: "Nhà phố của gia đình An",
    },
    PAUSED: {
      email: "phase4-paused-desktop@example.com",
      projectName: "Nhà Phase 4 tạm dừng desktop",
    },
  },
  "mobile-chromium": {
    CONFIRMED: {
      email: "phase4-confirmed-mobile@example.com",
      projectName: "Nhà Phase 4 xác nhận mobile",
    },
    PAUSED: {
      email: "phase4-paused-mobile@example.com",
      projectName: "Nhà Phase 4 tạm dừng mobile",
    },
  },
} as const;

function fixtureFor(testInfo: TestInfo, decision: Decision) {
  const projectFixtures =
    fixtures[testInfo.project.name as keyof typeof fixtures];
  if (!projectFixtures) {
    throw new Error(`Missing Phase 4 fixture for ${testInfo.project.name}.`);
  }
  return projectFixtures[decision];
}

function observeRuntimeFailures(page: Page) {
  const consoleErrors: string[] = [];
  const failedApiResponses: Array<{ status: number; path: string }> = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("response", (response) => {
    if (response.url().includes("/api/v1/") && response.status() >= 400) {
      failedApiResponses.push({
        status: response.status(),
        path: new URL(response.url()).pathname,
      });
    }
  });
  return { consoleErrors, failedApiResponses };
}

async function loginAndOpenAnalysis(
  page: Page,
  fixture: { email: string; projectName: string },
) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(fixture.email);
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();

  await expect(page).toHaveURL(/\/console$/);
  await page
    .getByRole("link", { name: `Tiếp tục ${fixture.projectName}` })
    .click();
  await page.getByRole("link", { name: "Xem Home DNA đã xác nhận" }).click();
  await page.getByRole("button", { name: "Xem bước tiếp theo" }).click();
  await page.getByRole("link", { name: "Bắt đầu phân tích" }).click();
  await expect(
    page.getByRole("button", { name: "Bắt đầu phân tích" }),
  ).toBeVisible();
}

async function generateResult(page: Page) {
  await page.getByRole("button", { name: "Bắt đầu phân tích" }).click();
  await expect(
    page.getByRole("link", { name: "Xem kết quả" }),
  ).toBeVisible({ timeout: 15_000 });
  await page.getByRole("link", { name: "Xem kết quả" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Gia đình có một nền tảng rõ hơn để thảo luận.",
    }),
  ).toBeVisible();
  await expect(page.getByText("Concept-only").first()).toBeVisible();
}

function waitForCanonicalProject(page: Page) {
  return page.waitForResponse((response) => {
    const path = new URL(response.url()).pathname;
    return (
      response.request().method() === "GET" &&
      /^\/api\/v1\/projects\/[^/]+$/.test(path) &&
      response.status() === 200
    );
  });
}

test("persists the confirmed Phase 4 path through the real API, worker, and PostgreSQL", async ({
  page,
}, testInfo) => {
  const fixture = fixtureFor(testInfo, "CONFIRMED");
  const runtime = observeRuntimeFailures(page);
  await loginAndOpenAnalysis(page, fixture);
  await generateResult(page);

  await page
    .getByRole("radio", { name: "Có, tôi thấy điều cần trao đổi" })
    .click();
  await page.getByRole("radio", { name: "Đúng hướng để tiếp tục" }).click();
  await expect(
    page.getByText(/Thay đổi có kiểm soát sẽ được mở ở giai đoạn tiếp theo/),
  ).toBeVisible();

  const canonicalProject = waitForCanonicalProject(page);
  await page.reload();
  await expect((await canonicalProject).json()).resolves.toMatchObject({
    project: { stage: "OVERALL_CONFIRMED" },
    pausedResumeTarget: null,
  });
  await expect(
    page.getByRole("radio", { name: "Có, tôi thấy điều cần trao đổi" }),
  ).toBeChecked();
  await expect(
    page.getByRole("radio", { name: "Đúng hướng để tiếp tục" }),
  ).toBeChecked();
  await expect(page).toHaveURL(/\/results$/);
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleErrors).toEqual([]);
});

test("persists the paused Phase 4 path and canonical resume target", async ({
  page,
}, testInfo) => {
  const fixture = fixtureFor(testInfo, "PAUSED");
  const runtime = observeRuntimeFailures(page);
  await loginAndOpenAnalysis(page, fixture);
  await generateResult(page);

  await page
    .getByRole("radio", { name: "Chưa, kết quả chưa cho điều mới" })
    .click();
  await page
    .getByRole("radio", { name: "Chưa sẵn sàng quyết định" })
    .click();
  await expect(
    page.getByText(
      "Dự án đã tạm dừng tại kết quả Light này. Bạn có thể quay lại khi sẵn sàng.",
    ),
  ).toBeVisible();

  const canonicalProject = waitForCanonicalProject(page);
  await page.reload();
  await expect((await canonicalProject).json()).resolves.toMatchObject({
    project: { stage: "PAUSED" },
    pausedResumeTarget: "LIGHT_RESULT_READY",
  });
  await expect(
    page.getByRole("radio", { name: "Chưa, kết quả chưa cho điều mới" }),
  ).toBeChecked();
  await expect(
    page.getByRole("radio", { name: "Chưa sẵn sàng quyết định" }),
  ).toBeChecked();
  await expect(page).toHaveURL(/\/results$/);
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleErrors).toEqual([]);
});
