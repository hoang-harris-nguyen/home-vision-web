import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError, createApiClient } from '@/api/client/api-client';
import { ProjectCreateForm } from './project-create-form';

const READINESS = {
  homeType: 'townhouse',
  stage: 'land_ready',
  goal: 'align_needs',
} as const;

type ProjectClient = Pick<
  ReturnType<typeof createApiClient>,
  'getSession' | 'createProject'
>;

function authenticatedClient(
  createProject = vi.fn<ProjectClient['createProject']>(),
): ProjectClient {
  return {
    getSession: vi.fn<ProjectClient['getSession']>().mockResolvedValue({
      account: {
        id: '00000000-0000-4000-8000-000000000001',
        email: 'owner@example.com',
        displayName: 'Owner Example',
        status: 'ACTIVE',
      },
      expiresAt: '2026-07-24T00:00:00.000Z',
      csrfToken: 'csrf-project-token',
    }),
    createProject,
  };
}

async function revealForm(client: ProjectClient) {
  render(
    <ProjectCreateForm
      client={client}
      locale="vi"
      readiness={READINESS}
      onCreated={vi.fn()}
    />,
  );
  await screen.findByRole('form', { name: 'Tạo dự án Home Vision' });
}

describe('ProjectCreateForm', () => {
  afterEach(cleanup);

  it('keeps the registration handoff when no authenticated session exists', async () => {
    const client: ProjectClient = {
      getSession: vi.fn().mockRejectedValue(
        new ApiRequestError(401, 'Authentication required', {
          requestId: 'request-1',
          code: 'AUTHENTICATION_REQUIRED',
        }),
      ),
      createProject: vi.fn(),
    };

    render(
      <ProjectCreateForm
        client={client}
        locale="vi"
        readiness={READINESS}
        onCreated={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Bắt đầu làm rõ nhu cầu' }),
    ).toHaveProperty('pathname', '/register');
    await waitFor(() => expect(client.getSession).toHaveBeenCalledOnce());
  });

  it('requires a name and both explicit consents, then focuses the summary', async () => {
    const client = authenticatedClient();
    await revealForm(client);

    fireEvent.click(screen.getByRole('button', { name: 'Tạo dự án' }));

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Kiểm tra lại thông tin');
    await waitFor(() => expect(document.activeElement).toBe(alert));
    expect(client.createProject).not.toHaveBeenCalled();
  });

  it('prevents duplicate submit and routes only after a successful 201 result', async () => {
    let resolveCreate: ((value: Awaited<ReturnType<ProjectClient['createProject']>>) => void) | undefined;
    const createProject = vi.fn<ProjectClient['createProject']>(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        }),
    );
    const client = authenticatedClient(createProject);
    const onCreated = vi.fn();
    render(
      <ProjectCreateForm
        client={client}
        locale="vi"
        readiness={READINESS}
        onCreated={onCreated}
      />,
    );
    await screen.findByRole('form', { name: 'Tạo dự án Home Vision' });

    fireEvent.change(screen.getByLabelText('Tên dự án'), {
      target: { value: ' Nhà của An ' },
    });
    fireEvent.click(screen.getByLabelText('Tôi đồng ý với chính sách riêng tư'));
    fireEvent.click(
      screen.getByLabelText('Tôi hiểu đây là concept, không phải hồ sơ thi công'),
    );
    const submit = screen.getByRole('button', { name: 'Tạo dự án' });
    fireEvent.click(submit);
    fireEvent.click(submit);

    expect(createProject).toHaveBeenCalledOnce();
    expect((submit as HTMLButtonElement).disabled).toBe(true);
    expect(createProject).toHaveBeenCalledWith(
      {
        name: 'Nhà của An',
        readiness: READINESS,
        consent: {
          privacyAccepted: true,
          conceptBoundaryAccepted: true,
          policyVersion: 'privacy-v1.0',
        },
      },
      expect.objectContaining({ idempotencyKey: expect.any(String) }),
    );

    resolveCreate?.({ project: { id: '00000000-0000-4000-8000-000000000010' } } as never);
    await waitFor(() =>
      expect(onCreated).toHaveBeenCalledWith(
        '00000000-0000-4000-8000-000000000010',
      ),
    );
  });

  it('reuses a key for an unchanged retry and creates a new key after editing', async () => {
    const createProject = vi
      .fn<ProjectClient['createProject']>()
      .mockRejectedValue(new TypeError('Network unavailable'));
    const client = authenticatedClient(createProject);
    await revealForm(client);

    const name = screen.getByLabelText('Tên dự án');
    fireEvent.change(name, { target: { value: 'Nhà của An' } });
    fireEvent.click(screen.getByLabelText('Tôi đồng ý với chính sách riêng tư'));
    fireEvent.click(
      screen.getByLabelText('Tôi hiểu đây là concept, không phải hồ sơ thi công'),
    );
    const submit = screen.getByRole('button', { name: 'Tạo dự án' });

    fireEvent.click(submit);
    await waitFor(() => expect(createProject).toHaveBeenCalledTimes(1));
    fireEvent.click(submit);
    await waitFor(() => expect(createProject).toHaveBeenCalledTimes(2));
    const firstKey = createProject.mock.calls[0]?.[1].idempotencyKey;
    const retryKey = createProject.mock.calls[1]?.[1].idempotencyKey;
    expect(retryKey).toBe(firstKey);

    fireEvent.change(name, { target: { value: 'Nhà của Bình' } });
    fireEvent.click(submit);
    await waitFor(() => expect(createProject).toHaveBeenCalledTimes(3));
    expect(createProject.mock.calls[2]?.[1].idempotencyKey).not.toBe(firstKey);
  });
});
