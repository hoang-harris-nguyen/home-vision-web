import { describe, expect, it, vi } from 'vitest';
import { ApiRequestError, createApiClient } from './api-client';

const clientRequestId = 'client-request-1';

function clientFor(fetcher: typeof fetch) {
  return createApiClient({
    baseUrl: 'http://localhost:4000/',
    fetcher,
    requestIdFactory: () => clientRequestId,
  });
}

describe('createApiClient', () => {
  it('posts registration with generated-contract body and credentialed browser semantics', async () => {
    const fetcher = vi.fn(async () =>
      Response.json(
        { status: 'VERIFICATION_REQUIRED' },
        { status: 202, headers: { 'X-Request-Id': 'server-request-1' } },
      ),
    );
    const abortController = new AbortController();

    await expect(
      clientFor(fetcher).createRegistration(
        {
          displayName: 'Owner Example',
          email: 'owner@example.com',
          password: 'Valid-password-123!',
        },
        { signal: abortController.signal },
      ),
    ).resolves.toEqual({ status: 'VERIFICATION_REQUIRED' });
    expect(fetcher).toHaveBeenCalledWith(
      'http://localhost:4000/api/v1/auth/registrations',
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Request-Id': clientRequestId,
        },
        body: JSON.stringify({
          displayName: 'Owner Example',
          email: 'owner@example.com',
          password: 'Valid-password-123!',
        }),
        signal: abortController.signal,
      },
    );
  });

  it('integrates login, keeps CSRF in memory, and sends it only on logout', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json(
          {
            account: {
              id: '00000000-0000-4000-8000-000000000001',
              email: 'owner@example.com',
              displayName: 'Nguyễn Văn A',
              status: 'ACTIVE',
            },
            expiresAt: '2026-07-24T00:00:00.000Z',
            csrfToken: 'csrf-in-memory',
          },
          { status: 200, headers: { 'X-Request-Id': 'login-request' } },
        ),
      )
      .mockResolvedValueOnce(
        Response.json(
          { ended: true },
          { status: 200, headers: { 'X-Request-Id': 'logout-request' } },
        ),
      );
    const client = clientFor(fetcher);

    await expect(
      client.createSession({
        email: 'owner@example.com',
        password: 'Valid-password-123!',
      }),
    ).resolves.toMatchObject({ account: { status: 'ACTIVE' } });
    expect(client.getCsrfToken()).toBe('csrf-in-memory');
    await expect(client.endSession()).resolves.toEqual({ ended: true });
    expect(client.getCsrfToken()).toBeUndefined();
    expect(fetcher.mock.calls[1]?.[1]).toMatchObject({
      method: 'DELETE',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'X-CSRF-Token': 'csrf-in-memory',
        'X-Request-Id': clientRequestId,
      },
    });
  });

  it('clears the in-memory CSRF token when session bootstrap becomes unauthenticated', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json(
          {
            account: {
              id: '00000000-0000-4000-8000-000000000001',
              email: 'owner@example.com',
              displayName: 'Owner Example',
              status: 'ACTIVE',
            },
            expiresAt: '2026-07-24T00:00:00.000Z',
            csrfToken: 'csrf-in-memory',
          },
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        Response.json(
          {
            error: {
              code: 'AUTHENTICATION_REQUIRED',
              message: 'Authentication required',
              requestId: 'session-expired-request',
            },
          },
          { status: 401 },
        ),
      );
    const client = clientFor(fetcher);

    await client.createSession({
      email: 'owner@example.com',
      password: 'Valid-password-123!',
    });
    expect(client.getCsrfToken()).toBe('csrf-in-memory');

    await expect(client.getSession()).rejects.toMatchObject({ status: 401 });
    expect(client.getCsrfToken()).toBeUndefined();
  });

  it('integrates verification resend and password reset request with generic accepted responses', async () => {
    const fetcher = vi.fn(async () =>
      Response.json(
        { accepted: true },
        { status: 202, headers: { 'X-Request-Id': 'action-request' } },
      ),
    );
    const client = clientFor(fetcher);

    await expect(
      client.requestEmailVerification({ email: 'owner@example.com' }),
    ).resolves.toEqual({ accepted: true });
    await expect(
      client.requestPasswordReset({ email: 'owner@example.com' }),
    ).resolves.toEqual({ accepted: true });
    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      'http://localhost:4000/api/v1/auth/email-verification-requests',
      expect.objectContaining({ body: JSON.stringify({ email: 'owner@example.com' }) }),
    );
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      'http://localhost:4000/api/v1/auth/password-reset-requests',
      expect.objectContaining({ body: JSON.stringify({ email: 'owner@example.com' }) }),
    );
  });

  it('rejects reset completion without exposing a malformed success body', async () => {
    const fetcher = vi.fn(async () =>
      Response.json(
        { completed: true, sessionsRevoked: false },
        { status: 200 },
      ),
    );

    await expect(
      clientFor(fetcher).resetPassword({
        token: 'opaque-token',
        newPassword: 'New-password-456!',
      }),
    ).rejects.toMatchObject({ status: 200, requestId: clientRequestId });
  });

  it('exposes generated rate-limit retry details to registration consumers', async () => {
    const fetcher = vi.fn(async () =>
      Response.json(
        {
          error: {
            code: 'AUTH_RATE_LIMITED',
            message: 'Safe API message',
            requestId: 'server-request-1',
            details: { retryAfterSeconds: 900 },
          },
        },
        {
          status: 429,
          headers: { 'X-Request-Id': 'server-request-1' },
        },
      ),
    );

    await expect(
      clientFor(fetcher).createRegistration({
        displayName: 'Owner Example',
        email: 'owner@example.com',
        password: 'Valid-password-123!',
      }),
    ).rejects.toMatchObject({
      status: 429,
      code: 'AUTH_RATE_LIMITED',
      details: { retryAfterSeconds: 900 },
    });
  });

  it.each([
    ['an unexpected successful status', 200, { status: 'VERIFICATION_REQUIRED' }],
    ['a malformed accepted body', 202, { status: 'ACTIVE' }],
  ])('rejects %s at the registration API boundary', async (_label, status, body) => {
    const fetcher = vi.fn(async () => Response.json(body, { status }));

    await expect(
      clientFor(fetcher).createRegistration({
        displayName: 'Owner Example',
        email: 'owner@example.com',
        password: 'Valid-password-123!',
      }),
    ).rejects.toMatchObject({
      status,
      code: undefined,
      requestId: clientRequestId,
    });
  });

  it('requests health with a safe request ID and forwards AbortSignal', async () => {
    const fetcher = vi.fn(async () =>
      Response.json({
        status: 'ok',
        service: 'home-vision-api',
        version: '1.0.0',
      }),
    );
    const abortController = new AbortController();

    await expect(
      clientFor(fetcher).getHealth({ signal: abortController.signal }),
    ).resolves.toEqual({
      status: 'ok',
      service: 'home-vision-api',
      version: '1.0.0',
    });
    expect(fetcher).toHaveBeenCalledWith(
      'http://localhost:4000/api/v1/health',
      expect.objectContaining({
        headers: {
          Accept: 'application/json',
          'X-Request-Id': clientRequestId,
        },
        signal: abortController.signal,
      }),
    );
  });

  it('replaces an unsafe client request ID before sending it', async () => {
    let observedInit: RequestInit | undefined;
    const fetcher = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      observedInit = init;
      return Response.json({
        status: 'ok',
        service: 'home-vision-api',
        version: '1.0.0',
      });
    });
    const client = createApiClient({
      baseUrl: 'http://localhost:4000',
      fetcher,
      requestIdFactory: () => 'unsafe request id',
    });

    await client.getHealth();

    const sentRequestId = new Headers(observedInit?.headers).get('X-Request-Id');
    expect(sentRequestId).toMatch(/^[A-Za-z0-9._:-]{1,128}$/);
    expect(sentRequestId).not.toBe('unsafe request id');
  });

  it.each([
    [400, 'BAD_REQUEST'],
    [401, 'UNAUTHORIZED'],
    [403, 'FORBIDDEN'],
    [404, 'RESOURCE_NOT_FOUND'],
    [409, 'PROJECT_LIFECYCLE_CONFLICT'],
    [422, 'VALIDATION_ERROR'],
    [500, 'INTERNAL_ERROR'],
    [501, 'NOT_IMPLEMENTED'],
  ] as const)('parses the generated error envelope for HTTP %i', async (status, code) => {
    const fetcher = vi.fn(async () =>
      Response.json(
        {
          error: {
            code,
            message: 'Safe API message',
            requestId: 'server-request-1',
            details: { reasonCodes: ['SAFE_REASON'] },
          },
        },
        {
          status,
          headers: { 'X-Request-Id': 'server-request-1' },
        },
      ),
    );

    const error = await clientFor(fetcher).getHealth().catch((value: unknown) => value);

    expect(error).toBeInstanceOf(ApiRequestError);
    if (!(error instanceof ApiRequestError)) throw new Error('Expected ApiRequestError');
    expect(error).toMatchObject({
      status,
      code,
      requestId: 'server-request-1',
      details: { reasonCodes: ['SAFE_REASON'] },
      message: 'Safe API message',
    });
  });

  it('keeps a valid response header request ID when the body ID differs', async () => {
    const fetcher = vi.fn(async () =>
      Response.json(
        {
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Safe API message',
            requestId: 'different-body-request',
          },
        },
        {
          status: 500,
          headers: { 'X-Request-Id': 'canonical-header-request' },
        },
      ),
    );

    await expect(clientFor(fetcher).getHealth()).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
      requestId: 'canonical-header-request',
    });
  });

  it.each([
    ['a missing response header', undefined],
    ['an invalid response header', 'invalid request id'],
  ])('falls back to the sent client request ID for %s', async (_label, responseId) => {
    const headers = new Headers({ 'content-type': 'application/json' });
    if (responseId) headers.set('X-Request-Id', responseId);
    const fetcher = vi.fn(async () =>
      new Response(
        JSON.stringify({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
            requestId: 'body-request-id',
          },
        }),
        { status: 401, headers },
      ),
    );

    await expect(clientFor(fetcher).getHealth()).rejects.toMatchObject({
      requestId: clientRequestId,
    });
  });

  it.each([
    ['non-JSON', () => new Response('upstream unavailable', { status: 503 })],
    [
      'a malformed envelope',
      () => Response.json({ error: { code: 42, message: ['unsafe'] } }, { status: 500 }),
    ],
  ])('returns a safe fallback without a fabricated code for %s', async (_label, response) => {
    const fetcher = vi.fn(async () => response());

    const error = await clientFor(fetcher).getHealth().catch((value: unknown) => value);

    expect(error).toBeInstanceOf(ApiRequestError);
    if (!(error instanceof ApiRequestError)) throw new Error('Expected ApiRequestError');
    expect(error).toMatchObject({
      status: expect.any(Number),
      code: undefined,
      requestId: clientRequestId,
      details: undefined,
    });
    expect(error.message).toMatch(/^API request failed with status /);
  });

  it('rejects inherited object keys as untrusted API error codes', async () => {
    const fetcher = vi.fn(async () =>
      Response.json(
        {
          error: {
            code: '__proto__',
            message: 'Untrusted message',
            requestId: 'server-request-1',
          },
        },
        {
          status: 500,
          headers: { 'X-Request-Id': 'server-request-1' },
        },
      ),
    );

    await expect(clientFor(fetcher).getHealth()).rejects.toMatchObject({
      status: 500,
      code: undefined,
      requestId: 'server-request-1',
      details: undefined,
      message: 'API request failed with status 500',
    });
  });
});
