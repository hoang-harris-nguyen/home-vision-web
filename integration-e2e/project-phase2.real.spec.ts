import { expect, test, type Page, type TestInfo } from "playwright/test";

const password = "Valid-password-123!";
const fixtures = {
  "desktop-chromium": {
    email: "project-owner-a@example.com",
    projectName: "Phase 2 real desktop",
  },
  "mobile-chromium": {
    email: "phase4-confirmed-mobile@example.com",
    projectName: "Phase 2 real mobile",
  },
} as const;

function fixtureFor(testInfo: TestInfo) {
  const fixture = fixtures[testInfo.project.name as keyof typeof fixtures];
  if (!fixture) {
    throw new Error(`Missing Phase 2 fixture for ${testInfo.project.name}.`);
  }
  return fixture;
}

function observeRuntimeFailures(page: Page) {
  const consoleProblems: string[] = [];
  const failedApiResponses: Array<{ status: number; path: string }> = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      consoleProblems.push(message.text());
    }
  });
  page.on("pageerror", (error) => consoleProblems.push(error.message));
  page.on("response", (response) => {
    if (response.url().includes("/api/v1/") && response.status() >= 400) {
      failedApiResponses.push({
        status: response.status(),
        path: new URL(response.url()).pathname,
      });
    }
  });
  return { consoleProblems, failedApiResponses };
}

test("completes readiness and creates a durable project through the real stack", async ({
  page,
}, testInfo) => {
  const fixture = fixtureFor(testInfo);
  const runtime = observeRuntimeFailures(page);

  await page.goto("/login");
  await page.getByLabel("Email").fill(fixture.email);
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/console$/);

  await page.goto("/get-started");
  await page.getByRole("radio", { name: "Nhà phố" }).check();
  await page.getByRole("button", { name: "Tiếp tục" }).click();
  await page
    .getByRole("radio", {
      name: "Đã có đất, chuẩn bị làm việc với kiến trúc sư",
    })
    .check();
  await page.getByRole("button", { name: "Tiếp tục" }).click();
  await page
    .getByRole("radio", { name: "Diễn đạt và thống nhất nhu cầu" })
    .check();
  await page.getByRole("button", { name: "Xem kết quả" }).click();

  const form = page.getByRole("form", { name: "Tạo dự án Home Vision" });
  await expect(form).toBeVisible();
  await page.getByLabel("Tên dự án").fill(fixture.projectName);
  await page.getByLabel("Tôi đồng ý với chính sách riêng tư").check();
  await page
    .getByLabel("Tôi hiểu đây là concept, không phải hồ sơ thi công")
    .check();
  await page.getByRole("button", { name: "Tạo dự án" }).click();

  await expect(page).toHaveURL(/\/projects\/[^/]+\/home-dna$/);
  await expect(
    page.getByRole("heading", {
      name: "Khi trở về nhà, bạn muốn cảm nhận điều gì nhất?",
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Khi trở về nhà, bạn muốn cảm nhận điều gì nhất?",
    }),
  ).toBeVisible();

  await page.goto("/console");
  await expect(
    page.getByText(fixture.projectName, { exact: true }),
  ).toBeVisible();
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleProblems).toEqual([]);
});
