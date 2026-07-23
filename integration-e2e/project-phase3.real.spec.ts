import { expect, test, type Page, type TestInfo } from "playwright/test";

const password = "Valid-password-123!";
const fixtures = {
  "desktop-chromium": {
    email: "project-owner-b@example.com",
    projectName: "Phase 3 real desktop",
  },
  "mobile-chromium": {
    email: "phase4-paused-mobile@example.com",
    projectName: "Phase 3 real mobile",
  },
} as const;

function fixtureFor(testInfo: TestInfo) {
  const fixture = fixtures[testInfo.project.name as keyof typeof fixtures];
  if (!fixture) {
    throw new Error(`Missing Phase 3 fixture for ${testInfo.project.name}.`);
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

function waitForDraftSave(page: Page) {
  return page.waitForResponse((response) => {
    const path = new URL(response.url()).pathname;
    return (
      response.request().method() === "PATCH" &&
      /^\/api\/v1\/projects\/[^/]+\/intake$/.test(path) &&
      response.status() === 200
    );
  });
}

test("saves, resumes, and confirms durable Home DNA through the real stack", async ({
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

  await page.getByRole("radio", { name: "3–4 người" }).check();
  await page.getByRole("checkbox", { name: "Có trẻ nhỏ" }).check();
  await page
    .getByRole("checkbox", { name: "Vợ/chồng hoặc người đồng hành" })
    .check();
  const familySave = waitForDraftSave(page);
  await page.getByRole("button", { name: "Tiếp tục" }).click();
  await familySave;
  await expect(page.getByRole("heading", { name: "Cách sống" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Cách sống" })).toBeVisible();
  await page.getByRole("button", { name: "Quay lại" }).click();
  await expect(page.getByRole("radio", { name: "3–4 người" })).toBeChecked();
  await expect(
    page.getByRole("checkbox", { name: "Có trẻ nhỏ" }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Tiếp tục" }).click();

  await page
    .getByRole("checkbox", { name: "Nấu ăn thường xuyên" })
    .check();
  await page
    .getByRole("checkbox", { name: "Làm việc hoặc học tại nhà" })
    .check();
  await page.getByRole("button", { name: "Tiếp tục" }).click();

  for (const priority of [
    "Không gian sinh hoạt chung",
    "Riêng tư khi cần",
    "Ánh sáng tự nhiên",
  ]) {
    await page.getByRole("checkbox", { name: priority }).check();
  }
  await page.getByRole("button", { name: "Sắp xếp và phân loại" }).click();
  for (const priority of [
    "Không gian sinh hoạt chung",
    "Riêng tư khi cần",
    "Ánh sáng tự nhiên",
  ]) {
    await page
      .getByRole("button", { name: `Chọn ${priority} vào Top 3` })
      .click();
    await page
      .getByLabel(`Mức linh hoạt của ${priority}`)
      .selectOption({ label: "Có thể cân nhắc" });
  }
  await page.getByRole("button", { name: "Tiếp tục" }).click();

  await page.getByRole("radio", { name: "Đã có đất" }).check();
  await page.getByRole("button", { name: "Mô tả phạm vi" }).click();
  await page
    .getByRole("radio", { name: "Tôi đã có kích thước cơ bản" })
    .check();
  await page.getByLabel("Chiều rộng gần đúng").fill("5");
  await page.getByLabel("Chiều dài gần đúng").fill("20");
  await page.getByRole("radio", { name: "2 tầng" }).check();
  await page.getByRole("radio", { name: "Từ 2–3 tỷ đồng" }).check();
  await page.getByRole("button", { name: "Kiểm tra lại" }).click();

  await expect(
    page.getByRole("heading", { name: "Home Vision đang hiểu gì?" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Đúng, xác nhận thông tin này" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Home DNA đã được xác nhận" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Home DNA đã được xác nhận" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Xem bước tiếp theo" }).click();
  await expect(
    page.getByRole("heading", { name: "Thông tin đã sẵn sàng cho Phase 4" }),
  ).toBeVisible();
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleProblems).toEqual([]);
});
