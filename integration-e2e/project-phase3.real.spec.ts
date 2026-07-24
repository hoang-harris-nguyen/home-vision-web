import { expect, test, type Page, type TestInfo } from "playwright/test";

const password = "Valid-password-123!";
const fixtures = {
  "desktop-chromium": {
    email: "project-owner-b@example.com",
    projectName: "Phase 5B discovery desktop",
  },
  "mobile-chromium": {
    email: "phase4-paused-mobile@example.com",
    projectName: "Phase 5B discovery mobile",
  },
} as const;

function fixtureFor(testInfo: TestInfo) {
  const fixture = fixtures[testInfo.project.name as keyof typeof fixtures];
  if (!fixture) throw new Error(`Missing discovery fixture.`);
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

async function createProject(page: Page, name: string) {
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
    .getByRole("radio", { name: "Hiểu ưu tiên và điểm đánh đổi" })
    .check();
  await page.getByRole("button", { name: "Xem kết quả" }).click();
  await page.getByLabel("Tên dự án").fill(name);
  await page.getByLabel("Tôi đồng ý với chính sách riêng tư").check();
  await page
    .getByLabel("Tôi hiểu đây là concept, không phải hồ sơ thi công")
    .check();
  await page.getByRole("button", { name: "Tạo dự án" }).click();
  await expect(page).toHaveURL(/\/projects\/[^/]+\/home-dna$/);
}

async function answerCurrentLayer(page: Page) {
  const group = page.getByRole("group", { name: "Chọn câu trả lời" });
  await expect(group).toBeVisible();
  while (await group.isVisible()) {
    const progress = page.getByText(/^Layer \d · Câu \d+\/\d+$/).first();
    const previousProgress = await progress.textContent();
    await group.locator("input").first().check();
    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === "PATCH" &&
        /\/discovery\/answers\//.test(new URL(response.url()).pathname) &&
        response.status() === 200,
    );
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await saved;
    await expect(
      page.getByText(previousProgress ?? "", { exact: true }),
    ).toHaveCount(0);
  }
}

async function advance(page: Page, buttonName: string | RegExp) {
  const advanced = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/discovery\/advance$/.test(new URL(response.url()).pathname) &&
      response.status() === 200,
  );
  await page.getByRole("button", { name: buttonName }).click();
  await expect(page.getByText("AI đang phân tích", { exact: true })).toBeVisible();
  await advanced;
}

test("saves, resumes, adapts three layers, and renders a durable Home DNA profile", async ({
  page,
}, testInfo) => {
  const fixture = fixtureFor(testInfo);
  const runtime = observeRuntimeFailures(page);

  await page.goto("/login");
  await page.getByLabel("Email").fill(fixture.email);
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/console$/);
  await createProject(page, fixture.projectName);

  await answerCurrentLayer(page);
  await expect(
    page.getByRole("button", { name: "Phân tích và mở Layer 2" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Phân tích và mở Layer 2" }),
  ).toBeVisible();

  await advance(page, "Phân tích và mở Layer 2");
  await expect(page.getByText("Layer 2 · Câu 1/", { exact: false })).toBeVisible();
  await answerCurrentLayer(page);
  await advance(page, "Phân tích và mở Layer 3");
  await expect(page.getByText("Layer 3 · Câu 1/", { exact: false })).toBeVisible();
  await answerCurrentLayer(page);
  await advance(page, "Phân tích tổng thể");

  await expect(
    page.getByRole("heading", {
      name: "Chân dung nhu cầu của gia đình bạn",
    }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nhu cầu cốt lõi" })).toBeVisible();
  await expect(
    page.getByText(/không phải mặt bằng hay bản vẽ kỹ thuật/),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Chân dung nhu cầu của gia đình bạn",
    }),
  ).toBeVisible();

  const visibleText = await page.locator("body").innerText();
  expect(visibleText).not.toMatch(
    /\b(?:three_to_four|young_children|work_study|quiet_time|MUST_KEEP|FLEXIBLE)\b/,
  );
  expect(visibleText).not.toContain("Unknown có tác động lớn nhất");
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleProblems).toEqual([]);
});
