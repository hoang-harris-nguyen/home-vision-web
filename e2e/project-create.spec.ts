import { expect, test, type Route } from "playwright/test";

const webOrigin =
  process.env.HOME_VISION_E2E_ORIGIN ?? "http://localhost:3200";
const PROJECT_ID = "00000000-0000-4000-8000-000000000010";
const corsHeaders = {
  "access-control-allow-origin": webOrigin,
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

function projectReadModel() {
  return {
    project: {
      id: PROJECT_ID,
      name: "Nhà của An",
      homeType: "townhouse",
      stage: "HOME_DNA_DRAFT",
      optimisticVersion: 0,
      currentProjectVersionId: null,
      createdAt: "2026-07-20T00:00:00.000Z",
      updatedAt: "2026-07-20T00:00:00.000Z",
    },
    permissions: { canEdit: true, canGenerate: false, canInvite: false },
    intake: {
      draft: {},
      completion: {
        family: "NOT_STARTED",
        lifestyle: "NOT_STARTED",
        priorities: "NOT_STARTED",
        site: "NOT_STARTED",
        review: "NOT_STARTED",
      },
      resumePosition: {
        stage: "family",
        prioritySubstep: "SELECT",
        siteSubstep: "MODE",
        view: "STAGE",
        followupIndex: 0,
      },
      followups: [],
      confirmedSnapshotId: null,
      optimisticVersion: 0,
      savedAt: "2026-07-20T00:00:00.000Z",
    },
    confirmedUnderstanding: null,
    activeJob: null,
    result: null,
    activeChangeProposal: null,
    pausedResumeTarget: null,
    versions: [],
    entitlement: { successfulChangesRemaining: null },
    privateReview: null,
  };
}

test("creates a qualified project with accessible focus at 320px and 1024px", async ({
  page,
}) => {
  let createHeaders: Record<string, string> | undefined;
  let readCount = 0;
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
        json: projectReadModel(),
      });
      return;
    }
    if (route.request().url().endsWith(`/projects/${PROJECT_ID}`)) {
      readCount += 1;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: projectReadModel(),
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
  await expect(page.getByText("Nhà của An", { exact: true })).toBeVisible();
  expect(createHeaders?.["x-csrf-token"]).toBe("csrf-project-token");
  expect(createHeaders?.["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/);
  expect(
    await page.evaluate(() =>
      sessionStorage.getItem("home-vision-readiness-v1-vi"),
    ),
  ).toBeNull();
  const readsBeforeRefresh = readCount;
  await page.reload();
  await expect(page.getByText("Nhà của An", { exact: true })).toBeVisible();
  expect(readCount).toBeGreaterThan(readsBeforeRefresh);
});

for (const [scenario, status, code, title] of [
  ["anonymous", 401, "AUTHENTICATION_REQUIRED", "Cần đăng nhập để mở dự án"],
  ["missing", 404, "RESOURCE_NOT_FOUND", "Không tìm thấy dự án"],
  ["invalid", 400, "BAD_REQUEST", "Đường dẫn dự án không hợp lệ"],
] as const) {
  test(`renders the safe ${scenario} direct-link state without hydrating Home DNA`, async ({
    page,
  }) => {
    const consoleProblems: string[] = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) {
        if (message.text().includes(`status of ${status}`)) return;
        consoleProblems.push(message.text());
      }
    });
    await page.route("**/api/v1/**", async (route) => {
      if (await fulfillPreflight(route)) return;
      if (route.request().url().endsWith("/auth/session")) {
        if (status === 401) {
          await route.fulfill({
            status,
            headers: corsHeaders,
            json: {
              error: {
                code,
                message: "Safe API message",
                requestId: "e2e-project-request",
              },
            },
          });
          return;
        }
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
      await route.fulfill({
        status,
        headers: corsHeaders,
        json: {
          error: {
            code,
            message: "Safe API message",
            requestId: "e2e-project-request",
          },
        },
      });
    });

    await page.goto(`/projects/${status === 400 ? "invalid" : PROJECT_ID}/home-dna`);

    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Gia đình" })).toHaveCount(0);
    expect(consoleProblems).toEqual([]);
  });
}

test("legacy Home DNA entry returns to readiness instead of a demo project", async ({
  page,
}) => {
  await page.goto("/get-started/home-dna");
  await expect(page).toHaveURL("/get-started");
});
