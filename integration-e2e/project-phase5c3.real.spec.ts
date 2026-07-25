import { expect, test, type Page, type TestInfo } from "playwright/test";

const password = "Valid-password-123!";
const fixtures = {
  "desktop-chromium": "project-owner-a@example.com",
  "mobile-chromium": "phase4-confirmed-mobile@example.com",
} as const;

function emailFor(testInfo: TestInfo) {
  const email = fixtures[testInfo.project.name as keyof typeof fixtures];
  if (!email) throw new Error(`Missing version fixture for ${testInfo.project.name}.`);
  return email;
}

async function apiRequest(
  page: Page,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    csrfToken?: string;
    idempotencyKey?: string;
  } = {},
) {
  return page.evaluate(
    async ({ path, options }) => {
      const response = await fetch(`http://localhost:4112/api/v1${path}`, {
        method: options.method ?? "GET",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "X-Request-Id": crypto.randomUUID(),
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...(options.csrfToken
            ? { "X-CSRF-Token": options.csrfToken }
            : {}),
          ...(options.idempotencyKey
            ? { "Idempotency-Key": options.idempotencyKey }
            : {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
      return { status: response.status, body: await response.json() };
    },
    { path, options },
  );
}

test("restores V1 as immutable V3 through the real API and UI", async ({
  page,
}, testInfo) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(emailFor(testInfo));
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/console$/);

  const projectLink = page.getByRole("link", { name: /^Tiếp tục / }).first();
  const projectHref = await projectLink.getAttribute("href", {
    timeout: 5_000,
  });
  if (!projectHref) throw new Error("Project link has no href.");
  const projectId = new URL(projectHref, "http://localhost:3100").pathname
    .split("/")
    .at(-1)!;

  const session = await apiRequest(page, "/auth/session");
  expect(session.status).toBe(200);
  const csrfToken = (session.body as { csrfToken: string }).csrfToken;
  const initial = await apiRequest(page, `/projects/${projectId}`);
  expect(initial.status).toBe(200);
  const expectedVersion = (
    initial.body as { project: { optimisticVersion: number } }
  ).project.optimisticVersion;

  const proposal = await apiRequest(
    page,
    `/projects/${projectId}/change-proposals`,
    {
      method: "POST",
      csrfToken,
      body: {
        expectedVersion,
        request: "Ưu tiên thêm ánh sáng tự nhiên",
      },
    },
  );
  expect(proposal.status).toBe(201);
  const preview = proposal.body as { id: string; previewVersion: string };
  const afterProposal = await apiRequest(page, `/projects/${projectId}`);
  const confirmVersion = (
    afterProposal.body as { project: { optimisticVersion: number } }
  ).project.optimisticVersion;
  const job = await apiRequest(
    page,
    `/projects/${projectId}/changes/${preview.id}/confirm`,
    {
      method: "POST",
      csrfToken,
      idempotencyKey: `phase5c3-change-${testInfo.project.name}`,
      body: {
        expectedVersion: confirmVersion,
        previewVersion: preview.previewVersion,
      },
    },
  );
  expect(job.status).toBe(202);
  const jobId = (job.body as { id: string }).id;
  await expect
    .poll(
      async () =>
        ((await apiRequest(page, `/jobs/${jobId}`)).body as { status: string })
          .status,
      { timeout: 20_000 },
    )
    .toBe("SUCCEEDED");

  await page.goto(`/projects/${projectId}/versions`);
  await expect(
    page.getByRole("heading", {
      name: "Xem lại các phiên bản của ngôi nhà",
    }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(
    page.getByRole("article").filter({ hasText: "Đang sử dụng" }),
  ).toHaveCount(1);

  const beforeRestore = await apiRequest(
    page,
    `/projects/${projectId}/versions?limit=20`,
  );
  const versions = (
    beforeRestore.body as { data: Array<{ id: string; versionNumber: number }> }
  ).data;
  const v1 = versions.find((version) => version.versionNumber === 1)!;

  await page.getByRole("button", { name: "Khôi phục V1" }).click();
  await expect(
    page.getByText(/Lịch sử hiện tại vẫn được giữ nguyên/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Xác nhận khôi phục" }).click();
  await expect(
    page.getByRole("status", { name: "Kết quả khôi phục" }),
  ).toContainText("Đã khôi phục thành một phiên bản mới.");
  await expect(page.getByRole("article")).toHaveCount(3);

  const afterRestore = await apiRequest(
    page,
    `/projects/${projectId}/versions?limit=20`,
  );
  expect(afterRestore.status).toBe(200);
  expect(afterRestore.body).toMatchObject({
    data: [
      {
        versionNumber: 3,
        isCurrent: true,
        restoredFromProjectVersionId: v1.id,
      },
      { versionNumber: 2, isCurrent: false },
      { versionNumber: 1, isCurrent: false },
    ],
  });
});
