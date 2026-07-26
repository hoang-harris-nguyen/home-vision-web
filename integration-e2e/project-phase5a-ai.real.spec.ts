import { expect, test, type Page } from "playwright/test";

const syntheticAccount = {
  email: "project-owner-a@example.com",
  password: "Valid-password-123!",
  projectName: "Phase 5B protected AI discovery",
};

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

async function createProject(page: Page) {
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
  await page.getByLabel("Tên dự án").fill(syntheticAccount.projectName);
  await page.getByLabel("Tôi đồng ý với chính sách riêng tư").check();
  await page
    .getByLabel("Tôi hiểu đây là concept, không phải hồ sơ thi công")
    .check();
  await page.getByRole("button", { name: "Tạo dự án" }).click();
  await expect(page).toHaveURL(/\/projects\/[^/]+\/home-dna$/);
}

async function answerCurrentStep(page: Page) {
  const group = page.getByRole("group", { name: "Chọn câu trả lời" });
  await expect(group).toBeVisible();
  while (await group.isVisible()) {
    const progress = page.getByText(/^Bước \d · Câu \d+\/\d+$/).first();
    const previousProgress = await progress.textContent();
    await group.locator("input").first().check();
    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === "PATCH" &&
        /\/discovery\/answers\//.test(new URL(response.url()).pathname),
    );
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    const response = await saved;
    expect(response.status(), await response.text()).toBe(200);
    await expect(
      page.getByText(previousProgress ?? "", { exact: true }),
    ).toHaveCount(0);
  }
}

async function advance(page: Page, name: string) {
  const advanced = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/discovery\/advance$/.test(new URL(response.url()).pathname),
  );
  await page.getByRole("button", { name }).click();
  const response = await advanced;
  expect(response.status(), await response.text()).toBe(200);
}

test("generates analysis and a controlled change through the protected OpenAI worker", async ({
  page,
}) => {
  const runtime = observeRuntimeFailures(page);
  await page.goto("/login");
  await page.getByLabel("Email").fill(syntheticAccount.email);
  await page.getByLabel("Mật khẩu").fill(syntheticAccount.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();

  await expect(page).toHaveURL(/\/console$/);
  await createProject(page);
  await answerCurrentStep(page);
  await advance(page, "Tiếp tục sang bước 2");
  await answerCurrentStep(page);
  await advance(page, "Tiếp tục sang bước 3");
  await answerCurrentStep(page);
  await advance(page, "Phân tích tổng thể");
  await expect(
    page.getByRole("heading", {
      name: "Chân dung nhu cầu của gia đình bạn",
    }),
  ).toBeVisible();

  const confirmed = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/discovery\/confirm$/.test(new URL(response.url()).pathname),
  );
  await page.getByRole("button", { name: "Tiếp tục đến phân tích" }).click();
  const confirmedResponse = await confirmed;
  expect(confirmedResponse.status()).toBe(201);
  await expect(page).toHaveURL(/\/projects\/[^/]+\/analysis$/);
  const started = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/analysis-jobs$/.test(new URL(response.url()).pathname),
  );
  await page.getByRole("button", { name: "Bắt đầu phân tích" }).click();
  const startedResponse = await started;
  expect(startedResponse.status()).toBe(202);

  const resultLink = page.getByRole("link", { name: "Xem kết quả" });
  await expect(resultLink).toBeVisible({ timeout: 240_000 });
  await resultLink.click();
  await expect(
    page.getByRole("heading", {
      name: "Gia đình có một nền tảng rõ hơn để thảo luận.",
    }),
  ).toBeVisible();
  await expect(page.getByText("Concept-only").first()).toBeVisible();
  await expect(page.getByLabel("Căn cứ đầu vào").first()).toBeVisible();

  const visibleResultText = await page.locator("body").innerText();
  expect(visibleResultText).not.toContain("Unknown có tác động lớn nhất");
  expect(visibleResultText).not.toMatch(
    /\b(?:three_to_four|young_children|work_study|quiet_time|under_two|MUST_KEEP|FLEXIBLE|unknown|ADAPTIVE_DISCOVERY)\b/,
  );
  expect(
    ["Lõi sinh hoạt chung", "Lớp đệm", "Khu riêng tư"].every((label) =>
      visibleResultText.includes(label),
    ),
  ).toBe(false);

  await page
    .getByRole("radio", { name: "Có, tôi thấy điều cần trao đổi" })
    .click();
  await page.getByRole("radio", { name: "Đúng hướng để tiếp tục" }).click();
  const projectId = new URL(page.url()).pathname.split("/").at(-2)!;
  await page.goto(`/projects/${projectId}/changes`);

  await page.getByRole("radio", { name: /Tăng lưu trữ ở bếp/ }).click();
  const previewed = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/change-proposals$/.test(new URL(response.url()).pathname),
  );
  await page.getByRole("button", { name: "Xem phạm vi và tác động" }).click();
  expect((await previewed).status()).toBe(201);
  await expect(
    page.getByRole("heading", { name: "Tăng lưu trữ ở bếp" }),
  ).toBeVisible();

  const confirmedChange = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      /\/changes\/[^/]+\/confirm$/.test(new URL(response.url()).pathname),
  );
  await page
    .getByRole("button", { name: "Xác nhận và tạo phiên bản mới" })
    .click();
  expect((await confirmedChange).status()).toBe(202);
  await expect(page).toHaveURL(/\/results$/, { timeout: 240_000 });

  const newAha = page.getByRole("radio", {
    name: "Có, tôi thấy điều cần trao đổi",
  });
  const newOverall = page.getByRole("radio", {
    name: "Đúng hướng để tiếp tục",
  });
  await expect(newAha).toBeEnabled();
  await expect(newAha).not.toBeChecked();
  await expect(newOverall).toBeDisabled();
  await expect(newOverall).not.toBeChecked();
  await newAha.click();
  await expect(newOverall).toBeEnabled();
  await newOverall.click();

  await page.goto(`/projects/${projectId}/versions`);
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(
    page.getByRole("article").filter({ hasText: "Đang sử dụng" }),
  ).toHaveCount(1);
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleErrors).toEqual([]);
});
