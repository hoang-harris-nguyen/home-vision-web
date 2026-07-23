import { expect, test, type Page, type Route } from "playwright/test";
import { createSyntheticResultFixture } from "../src/components/result/synthetic-result-fixture";

const webOrigin =
  process.env.HOME_VISION_E2E_ORIGIN ?? "http://localhost:3200";
const PROJECT_ID = "00000000-0000-4000-8000-000000000040";
const SNAPSHOT_ID = "20000000-0000-4000-8000-000000000040";
const JOB_ID = "30000000-0000-4000-8000-000000000040";
const VERSION_ID = "40000000-0000-4000-8000-000000000040";
const RESULT_ID = "50000000-0000-4000-8000-000000000040";
const corsHeaders = {
  "access-control-allow-origin": webOrigin,
  "access-control-allow-credentials": "true",
  "access-control-allow-headers":
    "Content-Type,Idempotency-Key,X-CSRF-Token,X-Request-Id",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "content-type": "application/json",
  "cache-control": "no-store",
  "x-request-id": "e2e-analysis-request",
};

function analysisJob(
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED",
) {
  return {
    id: JOB_ID,
    type: "ANALYSIS",
    status,
    step:
      status === "SUCCEEDED"
        ? "COMPLETED"
        : status === "FAILED"
          ? "CHECKING_BOUNDARIES"
          : status === "RUNNING"
            ? "CHECKING_CONFLICTS"
            : "QUEUED",
    projectId: PROJECT_ID,
    projectVersionId: status === "SUCCEEDED" ? VERSION_ID : null,
    resultResourceId: status === "SUCCEEDED" ? RESULT_ID : null,
    failure:
      status === "FAILED"
        ? {
            code: "ANALYSIS_FAILED_RETRYABLE",
            message: "Dịch vụ tạm thời chưa phản hồi.",
            isRetryable: true,
          }
        : null,
    attempt: status === "PENDING" ? 0 : 1,
    maxAttempts: 3,
    createdAt: "2026-07-22T01:00:00.000Z",
    updatedAt: "2026-07-22T01:00:01.000Z",
    completedAt: ["SUCCEEDED", "FAILED"].includes(status)
      ? "2026-07-22T01:00:02.000Z"
      : null,
  };
}

function projectReadModel({
  job = null,
  ready = false,
  stage,
  ahaDecision = null,
  optimisticVersion,
}: {
  job?: ReturnType<typeof analysisJob> | null;
  ready?: boolean;
  stage?: "LIGHT_RESULT_READY" | "OVERALL_CONFIRMED" | "PAUSED";
  ahaDecision?: "YES_NEW_DECISION" | "NO_NEW_VALUE" | null;
  optimisticVersion?: number;
} = {}) {
  const result = createSyntheticResultFixture(PROJECT_ID);
  return {
    project: {
      id: PROJECT_ID,
      name: "Nhà bền vững của An",
      homeType: "townhouse",
      stage: stage ?? (ready
        ? "LIGHT_RESULT_READY"
        : job?.status === "FAILED" || job?.status === "PENDING"
          ? "ANALYSIS_PENDING"
          : job
            ? "ANALYSIS_RUNNING"
            : "ANALYSIS_PENDING"),
      optimisticVersion: optimisticVersion ?? (ready ? 7 : 2),
      currentProjectVersionId: ready ? VERSION_ID : null,
      createdAt: "2026-07-22T00:00:00.000Z",
      updatedAt: "2026-07-22T01:00:00.000Z",
    },
    permissions: { canEdit: true, canGenerate: true, canInvite: false },
    intake: {
      draft: {},
      completion: {
        family: "COMPLETE",
        lifestyle: "COMPLETE",
        priorities: "COMPLETE",
        site: "COMPLETE",
        review: "COMPLETE",
      },
      resumePosition: {
        stage: "review",
        prioritySubstep: "CLASSIFY",
        siteSubstep: "DETAILS",
        view: "STAGE",
        followupIndex: 0,
      },
      followups: [],
      confirmedSnapshotId: SNAPSHOT_ID,
      optimisticVersion: 2,
      savedAt: "2026-07-22T00:30:00.000Z",
    },
    confirmedUnderstanding: {
      snapshotId: SNAPSHOT_ID,
      schemaVersion: 1,
      answers: {},
      projectStage: "UNDERSTANDING_REVIEW",
      optimisticVersion: 2,
      confirmedAt: "2026-07-22T00:40:00.000Z",
    },
    activeJob: job,
    result: ready
      ? {
          ...result,
          id: RESULT_ID,
          projectVersionId: VERSION_ID,
          ahaDecision,
        }
      : null,
    activeChangeProposal: null,
    pausedResumeTarget: stage === "PAUSED" ? "LIGHT_RESULT_READY" : null,
    versions: ready
      ? [
          {
            id: VERSION_ID,
            versionNumber: 1,
            label: "V1 · Kết quả đầu tiên",
            isCurrent: true,
            createdAt: "2026-07-22T01:00:02.000Z",
          },
        ]
      : [],
    entitlement: { successfulChangesRemaining: null },
    privateReview: null,
  };
}

function authSession() {
  return {
    account: {
      id: "00000000-0000-4000-8000-000000000001",
      email: "owner@example.com",
      displayName: "Owner Example",
      status: "ACTIVE",
    },
    expiresAt: "2026-07-24T00:00:00.000Z",
    csrfToken: "csrf-analysis-token",
  };
}

async function fulfillPreflight(route: Route): Promise<boolean> {
  if (route.request().method() !== "OPTIONS") return false;
  await route.fulfill({ status: 204, headers: corsHeaders });
  return true;
}

function observeConsole(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("starts, refreshes, and renders a canonical analysis result", async ({
  context,
  page,
}) => {
  let started = false;
  let ready = false;
  let startBody: unknown;
  let startHeaders: Record<string, string> | undefined;
  const consoleErrors = observeConsole(page);

  await context.route("**/api/v1/**", async (route) => {
    if (await fulfillPreflight(route)) return;
    const url = route.request().url();
    if (url.endsWith("/auth/session")) {
      await route.fulfill({ status: 200, headers: corsHeaders, json: authSession() });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}/analysis-jobs`)) {
      started = true;
      startBody = route.request().postDataJSON();
      startHeaders = route.request().headers();
      await route.fulfill({ status: 202, headers: corsHeaders, json: analysisJob("PENDING") });
      return;
    }
    if (url.endsWith(`/jobs/${JOB_ID}`)) {
      ready = true;
      await route.fulfill({ status: 200, headers: corsHeaders, json: analysisJob("SUCCEEDED") });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}`)) {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: ready
          ? projectReadModel({ ready: true })
          : projectReadModel({ job: started ? analysisJob("PENDING") : null }),
      });
      return;
    }
    await route.abort();
  });

  await page.goto(`/projects/${PROJECT_ID}/analysis`);
  await page.getByRole("button", { name: "Bắt đầu phân tích" }).click();
  await expect(page.getByRole("button", { name: "Làm mới trạng thái" })).toBeVisible();
  await page.getByRole("button", { name: "Làm mới trạng thái" }).click();
  await expect(page.getByRole("link", { name: "Xem kết quả" })).toBeVisible();

  expect(startBody).toEqual({ expectedVersion: 2, confirmedSnapshotId: SNAPSHOT_ID });
  expect(startHeaders?.["x-csrf-token"]).toBe("csrf-analysis-token");
  expect(startHeaders?.["idempotency-key"]).toContain(`analysis-${PROJECT_ID}-2-`);

  await page.getByRole("link", { name: "Xem kết quả" }).click();
  await expect(
    page.getByRole("heading", { name: "Gia đình có một nền tảng rõ hơn để thảo luận." }),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: "Sơ đồ zoning concept của gia đình" })).toBeVisible();
  await expect(page.getByText("Concept-only").first()).toBeVisible();
  await expect(page.getByText(/%/)).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  expect(consoleErrors).toEqual([]);
});

test("shows a safe retryable failure and starts a fresh attempt", async ({
  context,
  page,
}) => {
  let retryCount = 0;
  const consoleErrors = observeConsole(page);
  await context.route("**/api/v1/**", async (route) => {
    if (await fulfillPreflight(route)) return;
    const url = route.request().url();
    if (url.endsWith("/auth/session")) {
      await route.fulfill({ status: 200, headers: corsHeaders, json: authSession() });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}/analysis-jobs`)) {
      retryCount += 1;
      await route.fulfill({ status: 202, headers: corsHeaders, json: analysisJob("PENDING") });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}`)) {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: projectReadModel({ job: analysisJob("FAILED") }),
      });
      return;
    }
    await route.abort();
  });

  await page.goto(`/projects/${PROJECT_ID}/analysis`);
  await expect(
    page.getByRole("alert").filter({ hasText: "Phân tích chưa thể hoàn tất" }),
  ).toContainText("Dịch vụ tạm thời chưa phản hồi.");
  await page.getByRole("button", { name: "Thử lại phân tích" }).focus();
  await expect(page.getByRole("button", { name: "Thử lại phân tích" })).toBeFocused();
  await page.getByRole("button", { name: "Thử lại phân tích" }).click();
  await expect(page.getByRole("button", { name: "Làm mới trạng thái" })).toBeVisible();
  expect(retryCount).toBe(1);
  expect(consoleErrors).toEqual([]);
});

test("persists result checkpoints and keeps Phase 5 unavailable", async ({
  context,
  page,
}) => {
  let feedbackSaved = false;
  let overallConfirmed = false;
  let feedbackBody: unknown;
  let overallBody: unknown;
  let feedbackHeaders: Record<string, string> | undefined;
  const consoleErrors = observeConsole(page);
  await context.route("**/api/v1/**", async (route) => {
    if (await fulfillPreflight(route)) return;
    const url = route.request().url();
    if (url.endsWith("/auth/session")) {
      await route.fulfill({ status: 200, headers: corsHeaders, json: authSession() });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}/result-feedback`)) {
      feedbackBody = route.request().postDataJSON();
      feedbackHeaders = route.request().headers();
      feedbackSaved = true;
      await route.fulfill({
        status: 201,
        headers: corsHeaders,
        json: {
          projectVersionId: VERSION_ID,
          ahaDecision: "YES_NEW_DECISION",
          recordedAt: "2026-07-22T09:00:00.000Z",
        },
      });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}/confirm-overall`)) {
      overallBody = route.request().postDataJSON();
      overallConfirmed = true;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          projectId: PROJECT_ID,
          stage: "OVERALL_CONFIRMED",
          optimisticVersion: 9,
          updatedAt: "2026-07-22T09:05:00.000Z",
          pausedResumeTarget: null,
        },
      });
      return;
    }
    if (url.endsWith(`/projects/${PROJECT_ID}`)) {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: projectReadModel({
          ready: true,
          stage: overallConfirmed ? "OVERALL_CONFIRMED" : "LIGHT_RESULT_READY",
          ahaDecision: feedbackSaved ? "YES_NEW_DECISION" : null,
          optimisticVersion: overallConfirmed ? 9 : feedbackSaved ? 8 : 7,
        }),
      });
      return;
    }
    await route.abort();
  });

  await page.goto(`/projects/${PROJECT_ID}/results`);
  await page
    .getByRole("radio", { name: "Có, tôi thấy điều cần trao đổi" })
    .click();
  await expect(
    page.getByRole("radio", { name: "Có, tôi thấy điều cần trao đổi" }),
  ).toBeChecked();
  expect(feedbackBody).toEqual({
    expectedVersion: 7,
    projectVersionId: VERSION_ID,
    ahaDecision: "YES_NEW_DECISION",
  });
  expect(feedbackHeaders?.["x-csrf-token"]).toBe("csrf-analysis-token");

  await page.getByRole("radio", { name: "Đúng hướng để tiếp tục" }).click();
  await expect(page.getByRole("radio", { name: "Đúng hướng để tiếp tục" })).toBeChecked();
  expect(overallBody).toEqual({ expectedVersion: 8, decision: "CONFIRMED" });
  await expect(
    page.getByText(/Thay đổi có kiểm soát sẽ được mở ở giai đoạn tiếp theo/),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Thử một thay đổi có kiểm soát" }),
  ).toHaveCount(0);
  await expect(page).toHaveURL(`/projects/${PROJECT_ID}/results`);
  expect(consoleErrors).toEqual([]);
});
