import { createHmac } from 'node:crypto';
import pg from 'pg';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import type { operations } from '../generated/schema';
import { ApiRequestError, createApiClient } from './api-client';

type CreateProjectBody =
  operations['createProjectV1']['requestBody']['content']['application/json'];
type SaveHomeDnaBody =
  operations['saveProjectHomeDnaDraftV1']['requestBody']['content']['application/json'];

const { Client } = pg;
const anonymousBaseUrl =
  process.env.API_PROJECTS_ANONYMOUS_URL ?? 'http://127.0.0.1:4111';
const sessionBaseUrl =
  process.env.API_PROJECTS_SESSION_URL ?? 'http://127.0.0.1:4112';
const databaseUrl = process.env.API_PROJECTS_DATABASE_URL;
const actionTokenKey = process.env.API_PROJECTS_ACTION_TOKEN_KEY;
const frontendOrigin =
  process.env.API_PROJECTS_FRONTEND_ORIGIN ?? 'http://localhost:3000';
const projectIdempotencyKey = '00000000-0000-4000-8000-000000000101';
const unknownProjectId = '00000000-0000-4000-8000-000000000199';
const projectInput: CreateProjectBody = {
  name: '  Nhà phố của gia đình An  ',
  readiness: {
    homeType: 'townhouse',
    stage: 'land_ready',
    goal: 'align_needs',
  },
  consent: {
    privacyAccepted: true,
    conceptBoundaryAccepted: true,
    policyVersion: 'privacy-v1.0',
  },
};
const completeHomeDnaDraft: SaveHomeDnaBody['draft'] = {
  householdSize: 'three_to_four',
  routines: ['cook'],
  priorities: ['shared_space', 'privacy', 'daylight'],
  topPriorities: ['shared_space', 'privacy', 'daylight'],
  priorityStatus: {
    shared_space: 'FLEXIBLE',
    privacy: 'FLEXIBLE',
    daylight: 'FLEXIBLE',
  },
  siteMode: 'known',
  siteDimensions: 'unknown',
  floors: 'unknown',
  budgetBand: 'unknown',
};

function decodeUuid(value: string): Buffer {
  return Buffer.from(value.replaceAll('-', ''), 'hex');
}

function deriveVerificationToken(
  tokenId: string,
  accountId: string,
  encodedKey: string,
): string {
  const input = Buffer.concat([
    Buffer.from('home-vision/auth/action-token/v1', 'utf8'),
    Buffer.from([0x00, 0x01]),
    decodeUuid(tokenId),
    decodeUuid(accountId),
  ]);
  return createHmac('sha256', Buffer.from(encodedKey, 'base64url'))
    .update(input)
    .digest('base64url');
}

function createCookieFetch(extraHeaders: Record<string, string> = {}) {
  let cookie = '';
  const fetcher: typeof fetch = async (input, init = {}) => {
    const headers = new Headers(init.headers);
    headers.set('Origin', frontendOrigin);
    if (cookie) headers.set('Cookie', cookie);
    for (const [name, value] of Object.entries(extraHeaders)) {
      headers.set(name, value);
    }
    const response = await fetch(input, { ...init, headers });
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';', 1)[0];
    return response;
  };
  return { fetcher, getCookie: () => cookie };
}

async function createVerifiedClient(
  database: pg.Client,
  email: string,
  displayName: string,
  extraHeaders: Record<string, string> = {},
) {
  if (!actionTokenKey) throw new Error('Missing project action-token key.');
  const cookieFetch = createCookieFetch(extraHeaders);
  const client = createApiClient({
    baseUrl: sessionBaseUrl,
    fetcher: cookieFetch.fetcher,
  });
  await client.createRegistration({
    email,
    displayName,
    password: 'Valid-password-123!',
  });
  const tokenResult = await database.query<{
    token_id: string;
    account_id: string;
  }>(
    `select token.id as token_id, token.account_id
       from auth_action_tokens token
       join accounts account on account.id = token.account_id
      where account.canonical_email = $1
        and token.purpose = 'verify_email'
        and token.superseded_at is null`,
    [email],
  );
  expect(tokenResult.rows).toHaveLength(1);
  const token = deriveVerificationToken(
    tokenResult.rows[0].token_id,
    tokenResult.rows[0].account_id,
    actionTokenKey,
  );
  await client.verifyEmail({ token });
  expect(cookieFetch.getCookie()).toMatch(/hv_session=/);
  return client;
}

async function createConfirmedProject(
  client: Awaited<ReturnType<typeof createVerifiedClient>>,
  name: string,
  idempotencyKey: string,
) {
  const created = await client.createProject(
    { ...projectInput, name },
    { idempotencyKey },
  );
  const saved = await client.saveProjectHomeDnaDraft(created.project.id, {
    expectedVersion: 0,
    draft: completeHomeDnaDraft,
    resumePosition: {
      stage: 'review',
      prioritySubstep: 'CLASSIFY',
      siteSubstep: 'DETAILS',
      view: 'STAGE',
      followupIndex: 0,
    },
  });
  await client.confirmProjectUnderstanding(created.project.id, {
    expectedVersion: saved.optimisticVersion,
  });
  return created.project.id;
}

describe.sequential('Phase 2 real project API', () => {
  let database: pg.Client;
  let ownerClient: Awaited<ReturnType<typeof createVerifiedClient>>;
  let otherOwnerClient: Awaited<ReturnType<typeof createVerifiedClient>>;
  let projectId = '';

  beforeAll(async () => {
    if (!databaseUrl) throw new Error('Missing project integration database URL.');
    database = new Client({ connectionString: databaseUrl });
    await database.connect();
    ownerClient = await createVerifiedClient(
      database,
      'project-owner-a@example.com',
      'Owner A',
      {
        Authorization: 'Bearer caller-controlled-token',
        'X-User-Id': '00000000-0000-4000-8000-000000000999',
      },
    );
    otherOwnerClient = await createVerifiedClient(
      database,
      'project-owner-b@example.com',
      'Owner B',
    );
  });

  afterAll(async () => {
    await database?.end();
  });

  it('creates once, replays identically, and rejects a changed idempotency fingerprint', async () => {
    const created = await ownerClient.createProject(projectInput, {
      idempotencyKey: projectIdempotencyKey,
    });
    const replayed = await ownerClient.createProject(projectInput, {
      idempotencyKey: projectIdempotencyKey,
    });
    projectId = created.project.id;

    expect(replayed).toEqual(created);
    expect(created.project).toMatchObject({
      name: 'Nhà phố của gia đình An',
      homeType: 'townhouse',
      stage: 'HOME_DNA_DRAFT',
      optimisticVersion: 0,
    });
    await expect(
      ownerClient.createProject(
        { ...projectInput, name: 'Tên dự án đã đổi' },
        { idempotencyKey: projectIdempotencyKey },
      ),
    ).rejects.toMatchObject({
      status: 409,
      code: 'IDEMPOTENCY_CONFLICT',
    } satisfies Partial<ApiRequestError>);
  });

  it('resolves the opaque-session owner and hides the project from another owner', async () => {
    await expect(ownerClient.getProject(projectId)).resolves.toMatchObject({
      project: { id: projectId, name: 'Nhà phố của gia đình An' },
    });
    await expect(otherOwnerClient.getProject(projectId)).rejects.toMatchObject({
      status: 404,
      code: 'RESOURCE_NOT_FOUND',
    } satisfies Partial<ApiRequestError>);
    await expect(otherOwnerClient.getProject(unknownProjectId)).rejects.toMatchObject({
      status: 404,
      code: 'RESOURCE_NOT_FOUND',
    } satisfies Partial<ApiRequestError>);
    await expect(ownerClient.listProjects()).resolves.toMatchObject({
      items: [{ id: projectId, name: 'Nhà phố của gia đình An' }],
      pageInfo: { itemCount: 1, hasNextPage: false, nextCursor: null },
    });
    await expect(otherOwnerClient.listProjects()).resolves.toMatchObject({
      items: [],
      pageInfo: { itemCount: 0, hasNextPage: false, nextCursor: null },
    });
  });

  it('persists, protects, and confirms one immutable Home DNA snapshot', async () => {
    const saved = await ownerClient.saveProjectHomeDnaDraft(projectId, {
      expectedVersion: 0,
      draft: completeHomeDnaDraft,
      resumePosition: {
        stage: 'review',
        prioritySubstep: 'CLASSIFY',
        siteSubstep: 'DETAILS',
        view: 'STAGE',
        followupIndex: 0,
      },
    });
    expect(saved).toMatchObject({
      draft: completeHomeDnaDraft,
      optimisticVersion: 1,
      confirmedSnapshotId: null,
    });

    await expect(
      ownerClient.saveProjectHomeDnaDraft(projectId, {
        expectedVersion: 0,
        draft: completeHomeDnaDraft,
        resumePosition: saved.resumePosition,
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: 'PROJECT_VERSION_CONFLICT',
    } satisfies Partial<ApiRequestError>);
    await expect(
      otherOwnerClient.saveProjectHomeDnaDraft(projectId, {
        expectedVersion: 0,
        draft: completeHomeDnaDraft,
        resumePosition: saved.resumePosition,
      }),
    ).rejects.toMatchObject({
      status: 404,
      code: 'RESOURCE_NOT_FOUND',
    } satisfies Partial<ApiRequestError>);

    const confirmed = await ownerClient.confirmProjectUnderstanding(projectId, {
      expectedVersion: 1,
    });
    const replayed = await ownerClient.confirmProjectUnderstanding(projectId, {
      expectedVersion: 1,
    });
    expect(replayed).toEqual(confirmed);
    expect(confirmed).toMatchObject({
      answers: completeHomeDnaDraft,
      projectStage: 'UNDERSTANDING_REVIEW',
      optimisticVersion: 2,
      schemaVersion: 1,
    });
    await expect(
      otherOwnerClient.confirmProjectUnderstanding(projectId, {
        expectedVersion: 1,
      }),
    ).rejects.toMatchObject({
      status: 404,
      code: 'RESOURCE_NOT_FOUND',
    } satisfies Partial<ApiRequestError>);

    const reloaded = await ownerClient.getProject(projectId);
    expect(reloaded).toMatchObject({
      project: {
        id: projectId,
        stage: 'UNDERSTANDING_REVIEW',
        optimisticVersion: 2,
      },
      intake: { confirmedSnapshotId: confirmed.snapshotId },
      confirmedUnderstanding: confirmed,
    });
    const snapshotCount = await database.query<{ count: string }>(
      'select count(*)::text as count from project_confirmed_understandings where project_id = $1',
      [projectId],
    );
    expect(snapshotCount.rows[0].count).toBe('1');
  });

  it('keeps anonymous access fail-closed with correlated request IDs', async () => {
    const requestId = 'phase-2-anonymous-adversarial';
    const response = await fetch(
      `${anonymousBaseUrl}/api/v1/projects/${projectId}`,
      {
        headers: {
          Authorization: 'Bearer caller-controlled-token',
          'X-User-Id': '00000000-0000-4000-8000-000000000999',
          'X-Request-Id': requestId,
        },
      },
    );
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(response.headers.get('X-Request-Id')).toBe(requestId);
    expect(body).toMatchObject({
      error: { code: 'AUTHENTICATION_REQUIRED', requestId },
    });
    await expect(
      createApiClient({ baseUrl: anonymousBaseUrl }).getProject(projectId),
    ).rejects.toMatchObject({
      status: 401,
      code: 'AUTHENTICATION_REQUIRED',
    } satisfies Partial<ApiRequestError>);
    await expect(
      createApiClient({ baseUrl: anonymousBaseUrl }).listProjects(),
    ).rejects.toMatchObject({
      status: 401,
      code: 'AUTHENTICATION_REQUIRED',
    } satisfies Partial<ApiRequestError>);
  });

  it('allows the configured browser origin and project headers through CORS', async () => {
    const response = await fetch(`${sessionBaseUrl}/api/v1/projects`, {
      method: 'OPTIONS',
      headers: {
        Origin: frontendOrigin,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers':
          'Content-Type, Idempotency-Key, X-CSRF-Token, X-Request-Id',
      },
    });
    const allowedHeaders =
      response.headers.get('Access-Control-Allow-Headers') ?? '';
    const exposedHeaders =
      response.headers.get('Access-Control-Expose-Headers') ?? '';

    expect(response.ok).toBe(true);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(frontendOrigin);
    expect(response.headers.get('Access-Control-Allow-Credentials')).toBe('true');
    expect(allowedHeaders.toLowerCase().split(/\s*,\s*/)).toEqual(
      expect.arrayContaining([
        'idempotency-key',
        'x-csrf-token',
        'x-request-id',
      ]),
    );
    expect(exposedHeaders.toLowerCase().split(/\s*,\s*/)).toContain(
      'x-request-id',
    );
  });

  it('prepares isolated confirmed projects for real Phase 4 browser decisions', async () => {
    const confirmedMobileClient = await createVerifiedClient(
      database,
      'phase4-confirmed-mobile@example.com',
      'Phase 4 Confirmed Mobile',
    );
    const pausedDesktopClient = await createVerifiedClient(
      database,
      'phase4-paused-desktop@example.com',
      'Phase 4 Paused Desktop',
    );
    const pausedMobileClient = await createVerifiedClient(
      database,
      'phase4-paused-mobile@example.com',
      'Phase 4 Paused Mobile',
    );

    await expect(
      Promise.all([
        createConfirmedProject(
          confirmedMobileClient,
          'Nhà Phase 4 xác nhận mobile',
          '00000000-0000-4000-8000-000000000102',
        ),
        createConfirmedProject(
          pausedDesktopClient,
          'Nhà Phase 4 tạm dừng desktop',
          '00000000-0000-4000-8000-000000000103',
        ),
        createConfirmedProject(
          pausedMobileClient,
          'Nhà Phase 4 tạm dừng mobile',
          '00000000-0000-4000-8000-000000000104',
        ),
      ]),
    ).resolves.toHaveLength(3);
  });
});
