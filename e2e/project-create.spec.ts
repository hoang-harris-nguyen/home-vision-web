import { expect, test, type Route } from "playwright/test";

const PROJECT_ID = "00000000-0000-4000-8000-000000000010";
const corsHeaders = {
  "access-control-allow-origin": "http://localhost:3000",
  "access-control-allow-credentials": "true",
  "access-control-allow-headers":
    "Content-Type,Idempotency-Key,X-CSRF-Token,X-Request-Id",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "content-type": "application/json",
  "x-request-id": "e2e-project-request",
};

async function fulfillPreflight(route: Route): Promise<boolean> {
  if (route.request().method() !== "OPTIONS") return false;
  await route.fulfill({ status: 204, headers: corsHeaders });
  return true;
}

test("creates a qualified project with accessible focus at 320px and 1024px", async ({
  page,
}) => {
  let createHeaders: Record<string, string> | undefined;
  await page.addInitScript(() => {
    if (sessionStorage.getItem("e2e-readiness-initialized")) return;
    sessionStorage.setItem("e2e-readiness-initialized", "true");
    sessionStorage.setItem(
      "home-vision-readiness-v1-vi",
      JSON.stringify({
        step: 2,
        answers: {
          homeType: "townhouse",
          stage: "land_ready",
          goal: "align_needs",
        },
      }),
    );
  });
  await page.route("**/api/v1/**", async (route) => {
    if (await fulfillPreflight(route)) return;
    if (route.request().url().endsWith("/auth/session")) {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          account: {
            id: "00000000-0000-4000-8000-000000000001",
            email: "owner@example.com",
            displayName: "Owner Example",
            status: "ACTIVE",
          },
          expiresAt: "2026-07-24T00:00:00.000Z",
          csrfToken: "csrf-project-token",
        },
      });
      return;
    }
    if (route.request().url().endsWith("/projects")) {
      createHeaders = route.request().headers();
      await route.fulfill({
        status: 201,
        headers: corsHeaders,
        json: {
          project: {
            id: PROJECT_ID,
            name: "Nhà của An",
            homeType: "townhouse",
            stage: "HOME_DNA_DRAFT",
            optimisticVersion: 0,
          },
          permissions: {
            canEdit: true,
            canGenerate: false,
            canInvite: false,
          },
          intake: {},
          activeJob: null,
          result: null,
          activeChangeProposal: null,
          pausedResumeTarget: null,
          versions: [],
          entitlement: { successfulChangesRemaining: null },
          privateReview: null,
        },
      });
      return;
    }
    await route.abort();
  });

  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/get-started");
  const form = page.getByRole("form", { name: "Tạo dự án Home Vision" });
  await expect(form).toBeVisible();

  await page.getByRole("button", { name: "Tạo dự án" }).click();
  const summary = form.getByRole("alert");
  await expect(summary).toBeFocused();
  await expect(summary).toContainText("Kiểm tra lại thông tin");
  const mobileDimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(mobileDimensions.scrollWidth).toBeLessThanOrEqual(
    mobileDimensions.clientWidth,
  );

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.getByLabel("Tên dự án").fill("Nhà của An");
  await page.getByLabel("Tôi đồng ý với chính sách riêng tư").check();
  await page
    .getByLabel("Tôi hiểu đây là concept, không phải hồ sơ thi công")
    .check();
  await page.getByRole("button", { name: "Tạo dự án" }).click();

  await expect(page).toHaveURL(`/projects/${PROJECT_ID}/home-dna`);
  expect(createHeaders?.["x-csrf-token"]).toBe("csrf-project-token");
  expect(createHeaders?.["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/);
  expect(
    await page.evaluate(() =>
      sessionStorage.getItem("home-vision-readiness-v1-vi"),
    ),
  ).toBeNull();
});
