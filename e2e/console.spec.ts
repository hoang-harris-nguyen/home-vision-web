import { expect, test, type Page } from 'playwright/test';

const projectId = '00000000-0000-4000-8000-000000000010';
const webOrigin = process.env.HOME_VISION_E2E_ORIGIN ?? 'http://localhost:3200';
const corsHeaders = {
  'access-control-allow-origin': webOrigin,
  'access-control-allow-credentials': 'true',
  'content-type': 'application/json',
  'x-request-id': 'e2e-console-request',
};

const projectRead = {
  project: {
    id: projectId,
    name: 'Nhà của An',
    homeType: 'townhouse',
    stage: 'HOME_DNA_DRAFT',
    optimisticVersion: 0,
    currentProjectVersionId: null,
    createdAt: '2026-07-20T10:00:00.000Z',
    updatedAt: '2026-07-21T10:00:00.000Z',
  },
  permissions: { canEdit: true, canGenerate: false, canInvite: false },
  intake: {
    draft: {},
    completion: {
      family: 'COMPLETE',
      lifestyle: 'COMPLETE',
      priorities: 'COMPLETE',
      site: 'COMPLETE',
      review: 'IN_PROGRESS',
    },
    resumePosition: {
      stage: 'review',
      prioritySubstep: 'CLASSIFY',
      siteSubstep: 'DETAILS',
      view: 'STAGE',
      followupIndex: 0,
    },
    followups: [],
    confirmedSnapshotId: null,
    optimisticVersion: 0,
    savedAt: '2026-07-21T10:00:00.000Z',
  },
  activeJob: null,
  result: null,
  activeChangeProposal: null,
  pausedResumeTarget: null,
  versions: [],
  entitlement: { successfulChangesRemaining: null },
  privateReview: null,
};

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
}

test('manages real project navigation without exposing payment actions', async ({ page }) => {
  const consoleProblems: string[] = [];
  const paymentRequests: string[] = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) consoleProblems.push(message.text());
  });
  page.on('request', (request) => {
    if (/billing|checkout|payment|payos/i.test(request.url())) paymentRequests.push(request.url());
  });
  await page.route('**/api/v1/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.endsWith('/auth/session')) {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          account: {
            id: '00000000-0000-4000-8000-000000000001',
            email: 'an@example.com',
            displayName: 'An',
            status: 'ACTIVE',
          },
          expiresAt: '2026-07-24T00:00:00.000Z',
          csrfToken: 'csrf-console',
        },
      });
      return;
    }
    if (pathname.endsWith(`/api/v1/projects/${projectId}`)) {
      await route.fulfill({ status: 200, headers: corsHeaders, json: projectRead });
      return;
    }
    if (pathname.endsWith('/api/v1/projects')) {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          items: [
            {
              id: projectId,
              name: 'Nhà của An',
              homeType: 'townhouse',
              stage: 'HOME_DNA_DRAFT',
              optimisticVersion: 0,
              createdAt: '2026-07-20T10:00:00.000Z',
              updatedAt: '2026-07-21T10:00:00.000Z',
            },
          ],
          pageInfo: { itemCount: 1, hasNextPage: false, nextCursor: null },
        },
      });
      return;
    }
    await route.abort();
  });

  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Xin chào, An' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Home Vision' })).toHaveAttribute(
    'src',
    /home-vision-logo-horizontal\.svg/,
  );
  await expect(page.getByRole('link', { name: 'Tổng quan' })).toHaveAttribute('href', '/');
  await expect(page.getByText('Nhà của An')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Đăng xuất' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sắp mở' })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'Tiếp tục Nhà của An' })).toHaveAttribute(
    'href',
    `/projects/${projectId}`,
  );
  await page.getByRole('link', { name: 'Tiếp tục Nhà của An' }).click();
  await expect(page.getByRole('heading', { name: 'Nhà của An' })).toBeVisible();
  await expect(page.getByText('4/5 phần đã hoàn thành · 1 đang làm')).toBeVisible();
  const homeDnaProgress = page.getByRole('list', { name: 'Tiến trình Home DNA' });
  await expect(homeDnaProgress.getByText('Gia đình').locator('..')).toHaveAttribute(
    'data-status',
    'complete',
  );
  await expect(homeDnaProgress.getByText('Rà soát').locator('..')).toHaveAttribute(
    'data-status',
    'in-progress',
  );
  await expect(page.getByRole('link', { name: 'Tiếp tục Home DNA' })).toHaveAttribute(
    'href',
    `/projects/${projectId}/home-dna`,
  );
  await expectNoHorizontalOverflow(page);

  await page.setViewportSize({ width: 320, height: 800 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Nhà của An' })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto('/console/account');
  await expect(page.getByRole('heading', { name: 'Tài khoản của bạn' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Đặt lại mật khẩu' })).toHaveAttribute(
    'href',
    '/reset-password',
  );
  await expect(page.getByRole('button', { name: 'Đăng xuất phiên này' })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto('/console');
  await expect(page.getByRole('heading', { name: 'Xin chào, An' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Home Vision' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Đăng xuất' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  expect(paymentRequests).toEqual([]);
  expect(consoleProblems).toEqual([]);
});

test('routes guests from landing to console and defers login until an authorized action', async ({ page }) => {
  await page.route('**/api/v1/auth/session', async (route) => {
    await route.fulfill({
      status: 401,
      headers: corsHeaders,
      json: {
        error: {
          code: 'AUTHENTICATION_REQUIRED',
          message: 'Authentication required',
          requestId: 'e2e-console-request',
        },
      },
    });
  });

  await page.goto('/');

  const start = page.getByRole('link', { name: /Bắt đầu/ }).first();
  await expect(start).toHaveAttribute('href', '/console');
  await start.click();
  await expect(page).toHaveURL('/console');
  await expect(page.getByRole('heading', { name: 'Console dự án' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tạo dự án mới' })).toHaveAttribute(
    'href',
    '/login',
  );
  await expect(page.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute('href', '/login');
  await expectNoHorizontalOverflow(page);
});
