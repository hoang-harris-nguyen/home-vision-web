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
  const optionLabels: string[] = [];
  await expect(group).toBeVisible();
  while (await group.isVisible()) {
    optionLabels.push(
      ...(await group
        .locator("label span")
        .allTextContents())
        .filter((label) => !["Khác", "Chưa chắc"].includes(label)),
    );
    const progress = page.getByText(/^Bước \d · Câu \d+\/\d+$/).first();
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
  return optionLabels;
}

async function advance(page: Page, buttonName: string | RegExp) {
  const advanced = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/discovery\/advance$/.test(new URL(response.url()).pathname) &&
      response.status() === 200,
  );
  await page.getByRole("button", { name: buttonName }).click();
  await expect(
    page.getByText("Đang phân tích câu trả lời", { exact: true }),
  ).toBeVisible();
  await advanced;
}

test("saves, resumes, adapts three steps, and renders a durable needs profile", async ({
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
    page.getByRole("button", { name: "Tiếp tục sang bước 2" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Tiếp tục sang bước 2" }),
  ).toBeVisible();

  await advance(page, "Tiếp tục sang bước 2");
  await expect(page.getByText("Bước 2 · Câu 1/", { exact: false })).toBeVisible();
  const stepTwoOptions = await answerCurrentLayer(page);
  expect(new Set(stepTwoOptions).size).toBe(stepTwoOptions.length);
  await advance(page, "Tiếp tục sang bước 3");
  await expect(page.getByText("Bước 3 · Câu 1/", { exact: false })).toBeVisible();
  const stepThreeOptions = await answerCurrentLayer(page);
  expect(new Set(stepThreeOptions).size).toBe(stepThreeOptions.length);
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
  await expect(
    page.getByRole("link", { name: "Hoàn tất và về tổng quan dự án" }),
  ).toBeVisible();

  const visibleText = await page.locator("body").innerText();
  expect(visibleText).not.toMatch(
    /\b(?:three_to_four|young_children|work_study|quiet_time|MUST_KEEP|FLEXIBLE)\b/,
  );
  expect(visibleText).not.toContain("Unknown có tác động lớn nhất");
  expect(visibleText).not.toMatch(/\b(?:AI|Layer|Home DNA|Concept)\b/i);
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleProblems).toEqual([]);
});
