import { expect, test, type Page } from "playwright/test";

const syntheticAccount = {
  email: "project-owner-a@example.com",
  password: "Valid-password-123!",
  projectName: "Nhà phố của gia đình An",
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

test("generates one synthetic result through the protected OpenAI worker", async ({
  page,
}) => {
  const runtime = observeRuntimeFailures(page);
  await page.goto("/login");
  await page.getByLabel("Email").fill(syntheticAccount.email);
  await page.getByLabel("Mật khẩu").fill(syntheticAccount.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();

  await expect(page).toHaveURL(/\/console$/);
  await page
    .getByRole("link", {
      name: `Tiếp tục ${syntheticAccount.projectName}`,
    })
    .click();
  await page.getByRole("link", { name: "Xem Home DNA đã xác nhận" }).click();
  await page.getByRole("button", { name: "Xem bước tiếp theo" }).click();
  await page.getByRole("link", { name: "Bắt đầu phân tích" }).click();
  await page.getByRole("button", { name: "Bắt đầu phân tích" }).click();

  const resultLink = page.getByRole("link", { name: "Xem kết quả" });
  await expect(async () => {
    await page.getByRole("button", { name: "Làm mới trạng thái" }).click();
    await expect(resultLink).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 120_000, intervals: [1_000, 2_000, 5_000] });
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
    /\b(?:three_to_four|young_children|work_study|quiet_time|under_two|MUST_KEEP|FLEXIBLE|unknown)\b/,
  );
  expect(
    ["Lõi sinh hoạt chung", "Lớp đệm", "Khu riêng tư"].every((label) =>
      visibleResultText.includes(label),
    ),
  ).toBe(false);
  expect(runtime.failedApiResponses).toEqual([]);
  expect(runtime.consoleErrors).toEqual([]);
});
