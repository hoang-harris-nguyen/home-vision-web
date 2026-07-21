import { describe, expect, it, vi } from 'vitest';
import { ApiRequestError, createApiClient } from './api-client';

const CLIENT_REQUEST_ID = 'client-project-request';
const PROJECT_ID = '00000000-0000-4000-8000-000000000010';
const PROJECT_BODY = {
  name: 'Family home',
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
} as const;
const HOME_DNA_SAVE_BODY = {
  expectedVersion: 0,
  draft: { householdSize: 'three_to_four' },
  resumePosition: {
    stage: 'family',
    prioritySubstep: 'SELECT',
    siteSubstep: 'MODE',
    view: 'STAGE',
    followupIndex: 0,
  },
} as const;

function sessionResponse() {
  return Response.json({
    account: {
      id: '00000000-0000-4000-8000-000000000001',
      email: 'owner@example.com',
      displayName: 'Owner Example',
      status: 'ACTIVE',
    },
    expiresAt: '2026-07-24T00:00:00.000Z',
    csrfToken: 'csrf-project-token',
  });
}

function projectResponse() {
  return {
    project: {
      id: PROJECT_ID,
      name: 'Family home',
      homeType: 'townhouse',
      stage: 'HOME_DNA_DRAFT',
      optimisticVersion: 0,
      currentProjectVersionId: null,
      createdAt: '2026-07-20T00:00:00.000Z',
      updatedAt: '2026-07-20T00:00:00.000Z',
    },
    permissions: { canEdit: true, canGenerate: false, canInvite: false },
    intake: {
      draft: {},
      completion: {
        family: 'NOT_STARTED',
        lifestyle: 'NOT_STARTED',
        priorities: 'NOT_STARTED',
        site: 'NOT_STARTED',
        review: 'NOT_STARTED',
      },
      resumePosition: {
        stage: 'family',
        prioritySubstep: 'SELECT',
        siteSubstep: 'MODE',
        view: 'STAGE',
        followupIndex: 0,
      },
      followups: [],
      confirmedSnapshotId: null,
      optimisticVersion: 0,
      savedAt: '2026-07-20T00:00:00.000Z',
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

function projectPageResponse() {
  return {
    items: [projectResponse().project],
    pageInfo: {
      itemCount: 1,
      hasNextPage: true,
      nextCursor: 'next-project-cursor',
    },
  };
}

function clientFor(fetcher: typeof fetch) {
  return createApiClient({
    baseUrl: 'http://localhost:4000/',
    fetcher,
    requestIdFactory: () => CLIENT_REQUEST_ID,
  });
}

describe('createApiClient createProject', () => {
  it('requires an authenticated in-memory CSRF token before making a request', async () => {
    const fetcher = vi.fn<typeof fetch>();

    await expect(
      clientFor(fetcher).createProject(PROJECT_BODY, {
        idempotencyKey: 'stable-attempt-1',
      }),
    ).rejects.toMatchObject({
      status: 401,
      code: 'AUTHENTICATION_REQUIRED',
      requestId: CLIENT_REQUEST_ID,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('posts generated create types with cookies, CSRF, idempotency, request ID, and AbortSignal', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(projectResponse(), {
          status: 201,
          headers: { 'X-Request-Id': 'server-project-request' },
        }),
      );
    const client = clientFor(fetcher);
    const abortController = new AbortController();
    await client.getSession();

    await expect(
      client.createProject(PROJECT_BODY, {
        idempotencyKey: 'stable-attempt-1',
        signal: abortController.signal,
      }),
    ).resolves.toEqual(projectResponse());
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      'http://localhost:4000/api/v1/projects',
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'Idempotency-Key': 'stable-attempt-1',
          'X-CSRF-Token': 'csrf-project-token',
          'X-Request-Id': CLIENT_REQUEST_ID,
        },
        body: JSON.stringify(PROJECT_BODY),
        signal: abortController.signal,
      },
    );
  });

  it.each([
    [400, 'BAD_REQUEST'],
    [401, 'AUTHENTICATION_REQUIRED'],
    [403, 'FORBIDDEN'],
    [404, 'RESOURCE_NOT_FOUND'],
    [409, 'IDEMPOTENCY_CONFLICT'],
    [422, 'INTAKE_VALIDATION_FAILED'],
    [500, 'INTERNAL_ERROR'],
  ] as const)('parses create-project HTTP %i errors', async (status, code) => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(
          {
            error: {
              code,
              message: 'Safe API message',
              requestId: 'server-project-request',
            },
          },
          {
            status,
            headers: { 'X-Request-Id': 'server-project-request' },
          },
        ),
      );
    const client = clientFor(fetcher);
    await client.getSession();

    await expect(
      client.createProject(PROJECT_BODY, {
        idempotencyKey: 'stable-attempt-1',
      }),
    ).rejects.toMatchObject({
      status,
      code,
      requestId: 'server-project-request',
    });

    if (status === 401) {
      await expect(
        client.createProject(PROJECT_BODY, {
          idempotencyKey: 'stable-attempt-1',
        }),
      ).rejects.toBeInstanceOf(ApiRequestError);
      expect(fetcher).toHaveBeenCalledTimes(2);
    }
  });

  it('rejects a malformed 201 response at the client boundary', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(Response.json({ project: { id: 42 } }, { status: 201 }));
    const client = clientFor(fetcher);
    await client.getSession();

    await expect(
      client.createProject(PROJECT_BODY, {
        idempotencyKey: 'stable-attempt-1',
      }),
    ).rejects.toMatchObject({ status: 201, requestId: CLIENT_REQUEST_ID });
  });
});

describe('createApiClient getProject', () => {
  it('encodes the generated path parameter and forwards cookies, request ID, and AbortSignal', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json(projectResponse(), {
        status: 200,
        headers: { 'X-Request-Id': 'server-project-read' },
      }),
    );
    const abortController = new AbortController();

    await expect(
      clientFor(fetcher).getProject('project/id with space', {
        signal: abortController.signal,
      }),
    ).resolves.toEqual(projectResponse());
    expect(fetcher).toHaveBeenCalledWith(
      'http://localhost:4000/api/v1/projects/project%2Fid%20with%20space',
      {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'X-Request-Id': CLIENT_REQUEST_ID,
        },
        signal: abortController.signal,
      },
    );
  });

  it.each([
    [401, 'AUTHENTICATION_REQUIRED'],
    [404, 'RESOURCE_NOT_FOUND'],
  ] as const)('parses safe project-read HTTP %i errors', async (status, code) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json(
        {
          error: {
            code,
            message: 'Safe API message',
            requestId: 'server-project-read',
          },
        },
        {
          status,
          headers: { 'X-Request-Id': 'server-project-read' },
        },
      ),
    );

    await expect(clientFor(fetcher).getProject(PROJECT_ID)).rejects.toMatchObject({
      status,
      code,
      requestId: 'server-project-read',
    });
  });

  it('rejects malformed project-read success bodies', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ project: { id: PROJECT_ID } }, { status: 200 }),
    );

    await expect(clientFor(fetcher).getProject(PROJECT_ID)).rejects.toMatchObject({
      status: 200,
      requestId: CLIENT_REQUEST_ID,
    });
  });
});

describe('createApiClient saveProjectHomeDnaDraft', () => {
  it('requires an authenticated in-memory CSRF token before saving', async () => {
    const fetcher = vi.fn<typeof fetch>();

    await expect(
      clientFor(fetcher).saveProjectHomeDnaDraft(
        PROJECT_ID,
        HOME_DNA_SAVE_BODY,
      ),
    ).rejects.toMatchObject({
      status: 401,
      code: 'AUTHENTICATION_REQUIRED',
      requestId: CLIENT_REQUEST_ID,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('patches generated save types with cookies, CSRF, request ID, and AbortSignal', async () => {
    const savedState = {
      ...projectResponse().intake,
      draft: HOME_DNA_SAVE_BODY.draft,
      completion: {
        ...projectResponse().intake.completion,
        family: 'COMPLETE',
      },
      optimisticVersion: 1,
      savedAt: '2026-07-21T00:00:00.000Z',
    } as const;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(savedState, {
          status: 200,
          headers: { 'X-Request-Id': 'server-home-dna-save' },
        }),
      );
    const client = clientFor(fetcher);
    const abortController = new AbortController();
    await client.getSession();

    await expect(
      client.saveProjectHomeDnaDraft(PROJECT_ID, HOME_DNA_SAVE_BODY, {
        signal: abortController.signal,
      }),
    ).resolves.toEqual(savedState);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/intake`,
      {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-CSRF-Token': 'csrf-project-token',
          'X-Request-Id': CLIENT_REQUEST_ID,
        },
        body: JSON.stringify(HOME_DNA_SAVE_BODY),
        signal: abortController.signal,
      },
    );
  });
});

describe('createApiClient confirmProjectUnderstanding', () => {
  it('posts only the generated expected version with CSRF protection', async () => {
    const confirmed = {
      snapshotId: '20000000-0000-4000-8000-000000000001',
      schemaVersion: 1,
      answers: {
        householdSize: 'three_to_four',
        spaceNeeds: [],
        decisionMakers: [],
        routines: ['cook'],
        priorities: ['shared_space', 'privacy', 'daylight'],
        topPriorities: ['shared_space', 'privacy', 'daylight'],
        priorityStatus: {
          shared_space: 'MUST_KEEP',
          privacy: 'FLEXIBLE',
          daylight: 'UNKNOWN',
        },
        siteMode: 'unknown',
        broadArea: 'Thành phố Thủ Đức',
        floors: 'unknown',
        budgetBand: 'unknown',
      },
      projectStage: 'UNDERSTANDING_REVIEW',
      optimisticVersion: 2,
      confirmedAt: '2026-07-21T02:00:00.000Z',
    } as const;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(confirmed, {
          status: 201,
          headers: { 'X-Request-Id': 'server-home-dna-confirm' },
        }),
      );
    const client = clientFor(fetcher);
    const abortController = new AbortController();
    await client.getSession();

    await expect(
      client.confirmProjectUnderstanding(
        PROJECT_ID,
        { expectedVersion: 1 },
        { signal: abortController.signal },
      ),
    ).resolves.toEqual(confirmed);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/confirm-understanding`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-CSRF-Token': 'csrf-project-token',
          'X-Request-Id': CLIENT_REQUEST_ID,
        },
        body: JSON.stringify({ expectedVersion: 1 }),
        signal: abortController.signal,
      },
    );
  });
});

describe('createApiClient listProjects', () => {
  it('uses generated query parameters, cookies, request ID, and AbortSignal', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json(projectPageResponse(), {
        status: 200,
        headers: { 'X-Request-Id': 'server-project-list' },
      }),
    );
    const abortController = new AbortController();

    await expect(
      clientFor(fetcher).listProjects(
        { limit: 12, cursor: 'cursor / with space' },
        { signal: abortController.signal },
      ),
    ).resolves.toEqual(projectPageResponse());
    expect(fetcher).toHaveBeenCalledWith(
      'http://localhost:4000/api/v1/projects?limit=12&cursor=cursor+%2F+with+space',
      {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'X-Request-Id': CLIENT_REQUEST_ID,
        },
        signal: abortController.signal,
      },
    );
  });

  it('rejects malformed project-page success bodies', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ items: [{ id: 42 }], pageInfo: {} }, { status: 200 }),
    );

    await expect(clientFor(fetcher).listProjects()).rejects.toMatchObject({
      status: 200,
      requestId: CLIENT_REQUEST_ID,
    });
  });
});
