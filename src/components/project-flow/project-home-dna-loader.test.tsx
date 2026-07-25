import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError, createApiClient } from '@/api/client/api-client';
import { ProjectHomeDnaLoader } from './project-home-dna-loader';

type ProjectClient = Pick<
  ReturnType<typeof createApiClient>,
  | 'getSession'
  | 'getProject'
  | 'saveProjectHomeDnaDraft'
  | 'saveProjectHomeDiscoveryAnswer'
  | 'advanceProjectHomeDiscovery'
  | 'confirmProjectDiscovery'
  | 'confirmProjectUnderstanding'
>;
type ProjectReadModel = Awaited<ReturnType<ProjectClient['getProject']>>;

function projectResponse(): ProjectReadModel {
  return {
    project: {
      id: '00000000-0000-4000-8000-000000000010',
      name: 'Nhà của An',
      homeType: 'townhouse',
      stage: 'HOME_DNA_DRAFT',
      optimisticVersion: 0,
      currentProjectVersionId: null,
      createdAt: '2026-07-20T00:00:00.000Z',
      updatedAt: '2026-07-20T00:00:00.000Z',
    },
    permissions: { canEdit: true, canGenerate: false, canInvite: false },
    intake: {
      discovery: {
        schemaVersion: 2,
        status: 'LAYER_1',
        currentLayer: 1,
        questions: [
          {
            id: 'arrival-feeling',
            layer: 1,
            prompt: 'Khi trở về nhà, bạn muốn cảm nhận điều gì nhất?',
            purpose: 'Khám phá cảm xúc mong muốn.',
            selectionMode: 'SINGLE',
            maxSelections: 1,
            options: [
              { id: 'calm', label: 'Bình yên' },
              { id: 'other', label: 'Khác' },
            ],
            allowOther: true,
            allowUnsure: false,
            sourceAnswerIds: [],
          },
        ],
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
  } as ProjectReadModel;
}

function clientWithGetProject(
  getProject: ProjectClient['getProject'],
): ProjectClient {
  return {
    getSession: vi.fn<ProjectClient['getSession']>().mockResolvedValue({
      account: {
        id: '00000000-0000-4000-8000-000000000001',
        email: 'owner@example.com',
        displayName: 'Owner',
        status: 'ACTIVE',
      },
      expiresAt: '2026-07-24T00:00:00.000Z',
      csrfToken: 'csrf-token',
    }),
    getProject,
    saveProjectHomeDnaDraft: vi.fn<ProjectClient['saveProjectHomeDnaDraft']>(),
    saveProjectHomeDiscoveryAnswer: vi.fn<
      ProjectClient['saveProjectHomeDiscoveryAnswer']
    >(),
    advanceProjectHomeDiscovery: vi.fn<
      ProjectClient['advanceProjectHomeDiscovery']
    >(),
    confirmProjectDiscovery: vi.fn<
      ProjectClient['confirmProjectDiscovery']
    >(),
    confirmProjectUnderstanding: vi.fn<
      ProjectClient['confirmProjectUnderstanding']
    >(),
  };
}

function clientRejecting(status: number, code: 'BAD_REQUEST' | 'AUTHENTICATION_REQUIRED' | 'RESOURCE_NOT_FOUND') {
  return clientWithGetProject(
    vi.fn<ProjectClient['getProject']>().mockRejectedValue(
      new ApiRequestError(status, 'Safe API message', {
        requestId: 'request-1',
        code,
      }),
    ),
  );
}

describe('ProjectHomeDnaLoader', () => {
  afterEach(() => {
    cleanup();
    sessionStorage.clear();
  });

  it('shows loading and hydrates Home DNA only from the canonical project read', async () => {
    let resolveProject: ((value: ProjectReadModel) => void) | undefined;
    const client = clientWithGetProject(
      vi.fn<ProjectClient['getProject']>(
        () =>
          new Promise<ProjectReadModel>((resolve) => {
            resolveProject = resolve;
          }),
      ),
    );
    render(
      <ProjectHomeDnaLoader
        client={client}
        projectId="00000000-0000-4000-8000-000000000010"
      />,
    );

    expect(screen.getByRole('status').textContent).toContain('Đang tải dự án');
    expect(screen.queryByText('Nhà của An')).toBeNull();
    await waitFor(() => expect(client.getProject).toHaveBeenCalledOnce());
    resolveProject?.(projectResponse());

    expect(await screen.findByText('Nhà của An')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: 'Về tổng quan dự án' })
        .getAttribute('href'),
    ).toBe('/projects/00000000-0000-4000-8000-000000000010');
    expect(
      screen.getByRole('link', { name: 'Tiếp tục sau' }).getAttribute('href'),
    ).toBe('/projects/00000000-0000-4000-8000-000000000010');
    expect(client.getProject).toHaveBeenCalledWith(
      '00000000-0000-4000-8000-000000000010',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(client.getSession).toHaveBeenCalledWith(
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it('renders an explicit sign-in state for anonymous or expired sessions', async () => {
    render(
      <ProjectHomeDnaLoader
        client={clientRejecting(401, 'AUTHENTICATION_REQUIRED')}
        projectId="00000000-0000-4000-8000-000000000010"
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Cần đăng nhập để mở dự án' }),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveProperty(
      'pathname',
      '/login',
    );
  });

  it('should reload the canonical confirmed snapshot without confirming again', async () => {
    const confirmedProject = projectResponse();
    confirmedProject.project.stage = 'UNDERSTANDING_REVIEW';
    confirmedProject.project.optimisticVersion = 2;
    confirmedProject.intake = {
      ...confirmedProject.intake,
      draft: {
        householdSize: 'three_to_four',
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
      completion: {
        family: 'COMPLETE',
        lifestyle: 'COMPLETE',
        priorities: 'COMPLETE',
        site: 'COMPLETE',
        review: 'COMPLETE',
      },
      resumePosition: {
        stage: 'review',
        prioritySubstep: 'CLASSIFY',
        siteSubstep: 'DETAILS',
        view: 'STAGE',
        followupIndex: 0,
      },
      confirmedSnapshotId: '20000000-0000-4000-8000-000000000001',
      optimisticVersion: 2,
    };
    confirmedProject.confirmedUnderstanding = {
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
    };
    const client = clientWithGetProject(
      vi.fn().mockResolvedValue(confirmedProject),
    );

    render(
      <ProjectHomeDnaLoader
        client={client}
        projectId="00000000-0000-4000-8000-000000000010"
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Home DNA đã được xác nhận' }),
    ).toBeTruthy();
    expect(client.confirmProjectUnderstanding).not.toHaveBeenCalled();
  });

  it.each([
    [404, 'RESOURCE_NOT_FOUND', 'Không tìm thấy dự án'],
    [400, 'BAD_REQUEST', 'Đường dẫn dự án không hợp lệ'],
  ] as const)('renders safe HTTP %i state without demo data', async (status, code, title) => {
    render(
      <ProjectHomeDnaLoader
        client={clientRejecting(status, code)}
        projectId="invalid-or-hidden"
      />,
    );

    expect(await screen.findByRole('heading', { name: title })).toBeTruthy();
    expect(screen.queryByText('Nhà mẫu')).toBeNull();
  });

  it('renders a retryable state for unexpected failures', async () => {
    const client = clientWithGetProject(
      vi.fn().mockRejectedValue(new TypeError('Network unavailable')),
    );
    render(
      <ProjectHomeDnaLoader
        client={client}
        projectId="00000000-0000-4000-8000-000000000010"
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Chưa thể mở dự án' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeTruthy();
  });
});
