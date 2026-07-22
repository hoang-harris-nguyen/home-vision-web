import { expect, test } from "playwright/test";

const projectName = "Nhà phố của gia đình An";

test("loads the confirmed project through the real Console, API, and PostgreSQL", async ({
  page,
}) => {
  const failedApiResponses: Array<{ status: number; url: string }> = [];
  page.on("response", (response) => {
    if (
      response.url().includes("/api/v1/") &&
      response.status() >= 400
    ) {
      failedApiResponses.push({
        status: response.status(),
        url: new URL(response.url()).pathname,
      });
    }
  });

  await page.goto("/login");
  await page.getByLabel("Email").fill("project-owner-a@example.com");
  await page.getByLabel("Mật khẩu").fill("Valid-password-123!");
  await page.getByRole("button", { name: "Đăng nhập" }).click();

  await expect(page).toHaveURL(/\/console$/);
  await expect(page.getByText(projectName, { exact: true })).toBeVisible();
  const continueLink = page.getByRole("link", {
    name: `Tiếp tục ${projectName}`,
  });
  await expect(continueLink).toBeVisible();
  await continueLink.click();

  await expect(page.getByRole("heading", { name: projectName })).toBeVisible();
  const confirmedLink = page.getByRole("link", {
    name: "Xem Home DNA đã xác nhận",
  });
  await expect(confirmedLink).toBeVisible();
  await confirmedLink.click();
  await expect(
    page.getByRole("heading", { name: "Home DNA đã được xác nhận" }),
  ).toBeVisible();
  expect(failedApiResponses).toEqual([]);
});
