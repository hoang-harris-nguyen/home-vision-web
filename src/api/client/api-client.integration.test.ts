import { describe, expect, it } from 'vitest';
import type { components } from '../generated/schema';
import { createApiClient } from './api-client';

type ApiErrorResponse = components['schemas']['ApiErrorResponseDto'];

const anonymousBaseUrl = process.env.API_ANONYMOUS_URL ?? 'http://127.0.0.1:4101';
const fixedBaseUrl = process.env.API_FIXED_URL ?? 'http://127.0.0.1:4102';
const frontendOrigin = 'http://localhost:3000';
const retainedPlaceholderPath =
  '/api/v1/projects/00000000-0000-4000-8000-000000000010/versions';

async function readError(response: Response) {
  return (await response.json()) as ApiErrorResponse;
}

describe('Phase 1 API foundation', () => {
  it.each([
    ['anonymous', anonymousBaseUrl],
    ['fixed principal', fixedBaseUrl],
  ])('uses the shipped client for health in %s mode', async (_mode, baseUrl) => {
    await expect(createApiClient({ baseUrl }).getHealth()).resolves.toEqual({
      status: 'ok',
      service: 'home-vision-api',
      version: '1.0.0',
    });
  });

  it('keeps anonymous mode fail-closed despite caller identity headers', async () => {
    const requestId = 'integration-anonymous-1';
    const response = await fetch(`${anonymousBaseUrl}${retainedPlaceholderPath}`, {
      headers: {
        Authorization: 'Bearer caller-controlled-token',
        'X-User-Id': 'caller-controlled-subject',
        'X-Request-Id': requestId,
      },
    });
    const body = await readError(response);

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('AUTHENTICATION_REQUIRED');
    expect(response.headers.get('X-Request-Id')).toBe(requestId);
    expect(body.error.requestId).toBe(requestId);
  });

  it('keeps fixed-principal mode server-owned and reaches the placeholder', async () => {
    const requestId = 'integration-fixed-1';
    const response = await fetch(`${fixedBaseUrl}${retainedPlaceholderPath}`, {
      headers: {
        Authorization: 'Bearer ignored-token',
        'X-User-Id': 'ignored-subject',
        'X-Request-Id': requestId,
      },
    });
    const body = await readError(response);

    expect(response.status).toBe(501);
    expect(body.error.code).toBe('NOT_IMPLEMENTED');
    expect(response.headers.get('X-Request-Id')).toBe(requestId);
    expect(body.error.requestId).toBe(requestId);
  });

  it('allows and exposes X-Request-Id for the configured browser origin', async () => {
    const response = await fetch(`${anonymousBaseUrl}${retainedPlaceholderPath}`, {
      method: 'OPTIONS',
      headers: {
        Origin: frontendOrigin,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'X-Request-Id',
      },
    });
    const allowedHeaders = response.headers.get('Access-Control-Allow-Headers') ?? '';
    const exposedHeaders = response.headers.get('Access-Control-Expose-Headers') ?? '';

    expect(response.ok).toBe(true);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(frontendOrigin);
    expect(allowedHeaders.toLowerCase().split(/\s*,\s*/)).toContain('x-request-id');
    expect(exposedHeaders.toLowerCase().split(/\s*,\s*/)).toContain('x-request-id');
    expect(response.headers.get('X-Request-Id')).toMatch(/^[A-Za-z0-9._:-]{1,128}$/);
  });
});
