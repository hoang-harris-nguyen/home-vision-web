import { expect, test, type Route } from "playwright/test";

const webOrigin =
  process.env.HOME_VISION_E2E_ORIGIN ?? "http://localhost:3200";
const PROJECT_ID = "00000000-0000-4000-8000-000000000030";
const corsHeaders = {
  "access-control-allow-origin": webOrigin,
  "access-control-allow-credentials": "true",
  "access-control-allow-headers":
    "Content-Type,X-CSRF-Token,X-Request-Id",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "content-type": "application/json",
  "cache-control": "no-store",
  "x-request-id": "e2e-home-dna-request",
};
const answers = {
  householdSize: "three_to_four",
  spaceNeeds: ["young_children"],
  decisionMakers: ["partner"],
  routines: ["cook"],
  priorities: ["shared_space", "privacy", "daylight"],
  topPriorities: ["shared_space", "privacy", "daylight"],
  priorityStatus: {
    shared_space: "FLEXIBLE",
    privacy: "FLEXIBLE",
    daylight: "FLEXIBLE",
  },
  siteMode: "known",
  siteDimensions: "known",
  siteWidthM: 5,
  siteDepthM: 20,
  floors: "two",
  budgetBand: "two_to_three",
};
const intake = {
  draft: answers,
  completion: {
    family: "COMPLETE",
    lifestyle: "COMPLETE",
    priorities: "COMPLETE",
    site: "COMPLETE",
    review: "IN_PROGRESS",
  },
  resumePosition: {
    stage: "review",
    prioritySubstep: "CLASSIFY",
    siteSubstep: "DETAILS",
    view: "STAGE",
    followupIndex: 0,
  },
  followups: [],
  confirmedSnapshotId: null,
  optimisticVersion: 1,
  savedAt: "2026-07-21T01:00:00.000Z",
};
const confirmedUnderstanding = {
  snapshotId: "20000000-0000-4000-8000-000000000030",
  schemaVersion: 1,
  answers,
  projectStage: "UNDERSTANDING_REVIEW",
  optimisticVersion: 2,
  confirmedAt: "2026-07-21T02:00:00.000Z",
};

async function fulfillPreflight(route: Route): Promise<boolean> {
  if (route.request().method() !== "OPTIONS") return false;
  await route.fulfill({ status: 204, headers: corsHeaders });
  return true;
}

test("confirms durable Home DNA and reopens the server snapshot", async ({
  context,
  page,
}) => {
  let confirmed = false;
  let confirmationBody: unknown;
  let confirmationHeaders: Record<string, string> | undefined;
  await context.route("**/api/v1/**", async (route) => {
    if (await fulfillPreflight(route)) return;
    const url = route.request().url();
    if (url.endsWith("/auth/session")) {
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
          csrfToken: "csrf-home-dna-token",
        },
      });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}/confirm-understanding`)) {
      confirmationBody = route.request().postDataJSON();
      confirmationHeaders = route.request().headers();
      confirmed = true;
      await route.fulfill({
        status: 201,
        headers: corsHeaders,
        json: confirmedUnderstanding,
      });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}`)) {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          project: {
            id: PROJECT_ID,
            name: "Nhà bền vững của An",
            homeType: "townhouse",
            stage: confirmed ? "UNDERSTANDING_REVIEW" : "HOME_DNA_DRAFT",
            optimisticVersion: confirmed ? 2 : 1,
            currentProjectVersionId: null,
            createdAt: "2026-07-21T00:00:00.000Z",
            updatedAt: "2026-07-21T02:00:00.000Z",
          },
          permissions: { canEdit: true, canGenerate: false, canInvite: false },
          intake: confirmed
            ? {
                ...intake,
                completion: { ...intake.completion, review: "COMPLETE" },
                confirmedSnapshotId: confirmedUnderstanding.snapshotId,
                optimisticVersion: 2,
              }
            : intake,
          confirmedUnderstanding: confirmed ? confirmedUnderstanding : null,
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

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/projects/${PROJECT_ID}/home-dna`);
  await page
    .getByRole("button", { name: "Đúng, xác nhận thông tin này" })
    .click();

  await expect(
    page.getByRole("heading", { name: "Home DNA đã được xác nhận" }),
  ).toBeVisible();
  expect(confirmationBody).toEqual({ expectedVersion: 1 });
  expect(confirmationHeaders?.["x-csrf-token"]).toBe("csrf-home-dna-token");
  await page.getByRole("button", { name: "Xem bước tiếp theo" }).click();
  await expect(
    page.getByRole("heading", { name: "Thông tin đã sẵn sàng cho Phase 4" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Bắt đầu phân tích" }),
  ).toHaveAttribute("href", `/projects/${PROJECT_ID}/analysis`);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);

  await page.close();
  const reopenedPage = await context.newPage();
  await reopenedPage.goto(`/projects/${PROJECT_ID}/home-dna`);
  await expect(
    reopenedPage.getByRole("heading", { name: "Home DNA đã được xác nhận" }),
  ).toBeVisible();
});
