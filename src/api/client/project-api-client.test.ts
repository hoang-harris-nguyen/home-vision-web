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
const ANALYSIS_JOB = {
  id: '30000000-0000-4000-8000-000000000001',
  type: 'ANALYSIS',
  status: 'PENDING',
  step: 'QUEUED',
  projectId: PROJECT_ID,
  projectVersionId: null,
  resultResourceId: null,
  failure: null,
  attempt: 0,
  maxAttempts: 3,
  createdAt: '2026-07-22T01:00:00.000Z',
  updatedAt: '2026-07-22T01:00:00.000Z',
  completedAt: null,
} as const;
const CONFIRMED_SNAPSHOT_ID = '20000000-0000-4000-8000-000000000001';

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
      currentProjectVersionId: null as string | null,
      createdAt: '2026-07-20T00:00:00.000Z',
      updatedAt: '2026-07-20T00:00:00.000Z',
    },
    permissions: { canEdit: true, canGenerate: false, canInvite: false },
    intake: {
      discovery: {
        schemaVersion: 2,
        status: 'LAYER_1',
        currentLayer: 1,
        questions: [],
        answers: [],
        synthesis: null,
      },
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

describe('createApiClient Home Discovery', () => {
  it('saves answers and advances layers with CSRF-protected generated contracts', async () => {
    const discovery = projectResponse().intake.discovery;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(discovery, {
          status: 200,
          headers: { 'X-Request-Id': 'server-discovery-save' },
        }),
      )
      .mockResolvedValueOnce(
        Response.json(discovery, {
          status: 200,
          headers: { 'X-Request-Id': 'server-discovery-advance' },
        }),
      );
    const client = clientFor(fetcher);
    await client.getSession();

    const answer = {
      expectedVersion: 0,
      selectedOptionIds: ['calm', 'other'],
      otherText: 'Yên tĩnh nhưng vẫn cảm nhận được gia đình.',
    };
    await expect(
      client.saveProjectHomeDiscoveryAnswer(
        PROJECT_ID,
        'arrival/feeling',
        answer,
      ),
    ).resolves.toEqual(discovery);
    await expect(
      client.advanceProjectHomeDiscovery(PROJECT_ID, { expectedVersion: 1 }),
    ).resolves.toEqual(discovery);

    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/discovery/answers/arrival%2Ffeeling`,
      expect.objectContaining({
        method: 'PATCH',
        credentials: 'include',
        headers: expect.objectContaining({
          'X-CSRF-Token': 'csrf-project-token',
        }),
        body: JSON.stringify(answer),
      }),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      3,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/discovery/advance`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({
          'X-CSRF-Token': 'csrf-project-token',
        }),
        body: JSON.stringify({ expectedVersion: 1 }),
      }),
    );
  });
});

describe('createApiClient confirmProjectUnderstanding', () => {
  it('confirms completed discovery through the protected discovery endpoint', async () => {
    const confirmed = {
      snapshotId: '20000000-0000-4000-8000-000000000001',
      schemaVersion: 2,
      answers: {
        kind: 'ADAPTIVE_DISCOVERY',
        synthesis: {
          profile: 'Gia đình muốn một nơi trở về bình yên.',
          meaningfulMoments: ['Quây quần sau một ngày dài.'],
          coreNeeds: ['Bình yên', 'Kết nối'],
          priorities: ['Gần gũi'],
          tensions: [],
          designPrinciples: ['Chuyển tiếp mềm giữa chung và riêng.'],
          experienceDirections: ['Thư thái khi trở về.'],
          openQuestions: [],
          confidence: 'HIGH',
          evidenceAnswerIds: ['answer-arrival'],
        },
        evidence: [],
      },
      projectStage: 'UNDERSTANDING_REVIEW',
      optimisticVersion: 4,
      confirmedAt: '2026-07-24T02:00:00.000Z',
    };
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(Response.json(confirmed, { status: 201 }));
    const client = clientFor(fetcher);
    await client.getSession();

    await expect(
      client.confirmProjectDiscovery(PROJECT_ID, { expectedVersion: 3 }),
    ).resolves.toEqual(confirmed);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/discovery/confirm`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ expectedVersion: 3 }),
      }),
    );
  });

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

describe('createApiClient project analysis lifecycle', () => {
  it('requires an authenticated CSRF token before starting analysis', async () => {
    const fetcher = vi.fn<typeof fetch>();

    await expect(
      clientFor(fetcher).startProjectAnalysis(
        PROJECT_ID,
        { expectedVersion: 2, confirmedSnapshotId: CONFIRMED_SNAPSHOT_ID },
        { idempotencyKey: 'analysis-attempt-1' },
      ),
    ).rejects.toMatchObject({
      status: 401,
      code: 'AUTHENTICATION_REQUIRED',
      requestId: CLIENT_REQUEST_ID,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('starts analysis with generated body and protected request metadata', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(ANALYSIS_JOB, {
          status: 202,
          headers: { 'X-Request-Id': 'server-analysis-start' },
        }),
      );
    const client = clientFor(fetcher);
    const abortController = new AbortController();
    await client.getSession();

    await expect(
      client.startProjectAnalysis(
        PROJECT_ID,
        { expectedVersion: 2, confirmedSnapshotId: CONFIRMED_SNAPSHOT_ID },
        {
          idempotencyKey: 'analysis-attempt-1',
          signal: abortController.signal,
        },
      ),
    ).resolves.toEqual(ANALYSIS_JOB);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/analysis-jobs`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'Idempotency-Key': 'analysis-attempt-1',
          'X-CSRF-Token': 'csrf-project-token',
          'X-Request-Id': CLIENT_REQUEST_ID,
        },
        body: JSON.stringify({
          expectedVersion: 2,
          confirmedSnapshotId: CONFIRMED_SNAPSHOT_ID,
        }),
        signal: abortController.signal,
      },
    );
  });

  it.each([
    [409, 'ANALYSIS_ALREADY_RUNNING'],
    [422, 'ANALYSIS_INPUT_UNSUPPORTED'],
    [500, 'INTERNAL_ERROR'],
  ] as const)('parses analysis-start HTTP %i errors', async (status, code) => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(
          {
            error: {
              code,
              message: 'Safe analysis message',
              requestId: 'server-analysis-start',
            },
          },
          { status, headers: { 'X-Request-Id': 'server-analysis-start' } },
        ),
      );
    const client = clientFor(fetcher);
    await client.getSession();

    await expect(
      client.startProjectAnalysis(
        PROJECT_ID,
        { expectedVersion: 2, confirmedSnapshotId: CONFIRMED_SNAPSHOT_ID },
        { idempotencyKey: 'analysis-attempt-1' },
      ),
    ).rejects.toMatchObject({ status, code, requestId: 'server-analysis-start' });
  });

  it('polls a job with cookies, request ID, and AbortSignal', async () => {
    const runningJob = {
      ...ANALYSIS_JOB,
      status: 'RUNNING',
      step: 'CHECKING_CONFLICTS',
      attempt: 1,
    } as const;
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json(runningJob, {
        status: 200,
        headers: { 'X-Request-Id': 'server-job-poll' },
      }),
    );
    const abortController = new AbortController();

    await expect(
      clientFor(fetcher).getJob(ANALYSIS_JOB.id, {
        signal: abortController.signal,
      }),
    ).resolves.toEqual(runningJob);
    expect(fetcher).toHaveBeenCalledWith(
      `http://localhost:4000/api/v1/jobs/${ANALYSIS_JOB.id}`,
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

  it('accepts the other generated job type at the shared poll boundary', async () => {
    const changeJob = {
      ...ANALYSIS_JOB,
      type: 'CHANGE_GENERATION',
      step: 'GENERATING_VERSION',
    } as const;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json(changeJob, { status: 200 }));

    await expect(clientFor(fetcher).getJob(changeJob.id)).resolves.toEqual(changeJob);
  });

  it('rejects malformed job success bodies at the client boundary', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ ...ANALYSIS_JOB, status: 'MAGIC' }, { status: 200 }),
    );

    await expect(clientFor(fetcher).getJob(ANALYSIS_JOB.id)).rejects.toMatchObject({
      status: 200,
      requestId: CLIENT_REQUEST_ID,
    });
  });
});

describe('createApiClient project result decisions', () => {
  it('submits feedback and overall decisions with CSRF, cookies, and AbortSignal', async () => {
    const feedback = {
      projectVersionId: '40000000-0000-4000-8000-000000000001',
      ahaDecision: 'YES_NEW_DECISION' as const,
      recordedAt: '2026-07-22T09:00:00.000Z',
    };
    const overall = {
      projectId: PROJECT_ID,
      stage: 'OVERALL_CONFIRMED' as const,
      optimisticVersion: 9,
      updatedAt: '2026-07-22T09:05:00.000Z',
      pausedResumeTarget: null,
    };
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(Response.json(feedback, { status: 201 }))
      .mockResolvedValueOnce(Response.json(overall, { status: 200 }));
    const client = clientFor(fetcher);
    const abortController = new AbortController();
    await client.getSession();

    await expect(
      client.submitProjectResultFeedback(
        PROJECT_ID,
        {
          expectedVersion: 7,
          projectVersionId: feedback.projectVersionId,
          ahaDecision: feedback.ahaDecision,
        },
        { signal: abortController.signal },
      ),
    ).resolves.toEqual(feedback);
    await expect(
      client.confirmProjectOverall(
        PROJECT_ID,
        { expectedVersion: 8, decision: 'CONFIRMED' },
        { signal: abortController.signal },
      ),
    ).resolves.toEqual(overall);

    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/result-feedback`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({
          'X-CSRF-Token': 'csrf-project-token',
          'X-Request-Id': CLIENT_REQUEST_ID,
        }),
        body: JSON.stringify({
          expectedVersion: 7,
          projectVersionId: feedback.projectVersionId,
          ahaDecision: feedback.ahaDecision,
        }),
        signal: abortController.signal,
      }),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      3,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/confirm-overall`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({
          'X-CSRF-Token': 'csrf-project-token',
          'X-Request-Id': CLIENT_REQUEST_ID,
        }),
        body: JSON.stringify({ expectedVersion: 8, decision: 'CONFIRMED' }),
        signal: abortController.signal,
      }),
    );
  });

  it('requires CSRF and rejects malformed decision success bodies', async () => {
    const client = clientFor(vi.fn<typeof fetch>());
    await expect(
      client.submitProjectResultFeedback(PROJECT_ID, {
        expectedVersion: 7,
        projectVersionId: '40000000-0000-4000-8000-000000000001',
        ahaDecision: 'NO_NEW_VALUE',
      }),
    ).rejects.toMatchObject({
      status: 401,
      code: 'AUTHENTICATION_REQUIRED',
    });

    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(
        Response.json(
          {
            projectId: PROJECT_ID,
            stage: 'PAUSED',
            optimisticVersion: 9,
            updatedAt: 'not-a-date',
            pausedResumeTarget: 'LIGHT_RESULT_READY',
          },
          { status: 200 },
        ),
      );
    const authenticated = clientFor(fetcher);
    await authenticated.getSession();
    await expect(
      authenticated.confirmProjectOverall(PROJECT_ID, {
        expectedVersion: 8,
        decision: 'PAUSED',
      }),
    ).rejects.toMatchObject({ status: 200, requestId: CLIENT_REQUEST_ID });
  });

  it.each([
    ['OVERALL_CONFIRMED', 'LIGHT_RESULT_READY'],
    ['PAUSED', null],
  ] as const)(
    'rejects the inconsistent %s resume-target invariant',
    async (stage, pausedResumeTarget) => {
      const fetcher = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(sessionResponse())
        .mockResolvedValueOnce(
          Response.json(
            {
              projectId: PROJECT_ID,
              stage,
              optimisticVersion: 9,
              updatedAt: '2026-07-22T09:05:00.000Z',
              pausedResumeTarget,
            },
            { status: 200 },
          ),
        );
      const client = clientFor(fetcher);
      await client.getSession();

      await expect(
        client.confirmProjectOverall(PROJECT_ID, {
          expectedVersion: 8,
          decision: stage === 'PAUSED' ? 'PAUSED' : 'CONFIRMED',
        }),
      ).rejects.toMatchObject({ status: 200, requestId: CLIENT_REQUEST_ID });
    },
  );
});

describe('createApiClient project versions', () => {
  const version = {
    id: '40000000-0000-4000-8000-000000000001',
    projectId: PROJECT_ID,
    versionNumber: 1,
    label: 'Phân tích đầu tiên',
    isCurrent: false,
    changed: [],
    retained: ['Ưu tiên không gian chung'],
    createdAt: '2026-07-22T09:00:00.000Z',
    restoredFromProjectVersionId: null,
    result: {
      id: '40000000-0000-4000-8000-000000000002',
      projectVersionId: '40000000-0000-4000-8000-000000000001',
      conceptSummary: 'Không gian chung là trung tâm.',
      recommendations: [],
      insight: {
        kind: 'HIGHEST_IMPACT_UNKNOWN',
        unknown: 'Chưa xác nhận hướng tiếp cận.',
      },
      diagram: {
        schemaVersion: 1,
        zones: [],
        relationships: [],
        assumptions: [],
      },
      assumptions: [],
      professionalChecks: [],
      ahaDecision: null,
      createdAt: '2026-07-22T09:00:00.000Z',
    },
    schemaVersion: 1,
  } as const;

  it('lists a validated version page with its cursor', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(
      Response.json({
        data: [version],
        pageInfo: {
          itemCount: 1,
          hasNextPage: true,
          nextCursor: 'next-version-cursor',
        },
      }),
    );

    await expect(
      clientFor(fetcher).listProjectVersions(PROJECT_ID, {
        limit: 1,
        cursor: 'current-version-cursor',
      }),
    ).resolves.toMatchObject({ data: [version] });
    expect(fetcher).toHaveBeenCalledWith(
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/versions?limit=1&cursor=current-version-cursor`,
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
  });

  it('restores with CSRF and idempotency headers', async () => {
    const restored = projectResponse();
    restored.project.optimisticVersion = 1;
    restored.project.currentProjectVersionId =
      '40000000-0000-4000-8000-000000000003';
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(Response.json(restored));
    const client = clientFor(fetcher);
    await client.getSession();

    await expect(
      client.restoreProjectVersion(
        PROJECT_ID,
        version.id,
        { expectedVersion: 0 },
        { idempotencyKey: 'restore-version-1' },
      ),
    ).resolves.toEqual(restored);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/versions/${version.id}/restore`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({
          'Idempotency-Key': 'restore-version-1',
          'X-CSRF-Token': 'csrf-project-token',
        }),
        body: JSON.stringify({ expectedVersion: 0 }),
      }),
    );
  });
});

describe('createApiClient controlled changes', () => {
  const proposal = {
    id: '60000000-0000-4000-8000-000000000001',
    projectId: PROJECT_ID,
    baseProjectVersionId: '40000000-0000-4000-8000-000000000001',
    scope: 'SMALL',
    reasonCode: 'BOUNDED_PREFERENCE_ADJUSTMENT',
    changed: ['Tăng lưu trữ ở bếp'],
    retained: ['Không gian chung yên tĩnh'],
    impacts: ['Cần cân bằng diện tích lưu trữ và thao tác'],
    uncertainties: [],
    quotaEffect: 'CONSUME_ON_SUCCESS',
    canConfirm: true,
    rebriefGroups: [],
    previewVersion: 'preview-version-1',
    createdAt: '2026-07-26T04:00:00.000Z',
  } as const;

  it('creates a validated server-owned preview with CSRF', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(Response.json(proposal, { status: 201 }));
    const client = clientFor(fetcher);
    await client.getSession();

    await expect(
      client.createProjectChangeProposal(PROJECT_ID, {
        expectedVersion: 9,
        request: 'Tăng lưu trữ ở bếp',
      }),
    ).resolves.toEqual(proposal);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/change-proposals`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({
          'X-CSRF-Token': 'csrf-project-token',
        }),
      }),
    );
  });

  it('confirms the current preview with CSRF and idempotency', async () => {
    const changeJob = {
      ...ANALYSIS_JOB,
      type: 'CHANGE_GENERATION',
      step: 'GENERATING_VERSION',
    } as const;
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(sessionResponse())
      .mockResolvedValueOnce(Response.json(changeJob, { status: 202 }));
    const client = clientFor(fetcher);
    await client.getSession();

    await expect(
      client.confirmProjectChange(
        PROJECT_ID,
        proposal.id,
        { expectedVersion: 10, previewVersion: proposal.previewVersion },
        { idempotencyKey: 'confirm-change-1' },
      ),
    ).resolves.toEqual(changeJob);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      `http://localhost:4000/api/v1/projects/${PROJECT_ID}/changes/${proposal.id}/confirm`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: expect.objectContaining({
          'Idempotency-Key': 'confirm-change-1',
          'X-CSRF-Token': 'csrf-project-token',
        }),
      }),
    );
  });
});
