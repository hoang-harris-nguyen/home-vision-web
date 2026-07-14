import { describe, expect, it, vi } from 'vitest';
import { ApiRequestError, createApiClient } from './api-client';

describe('createApiClient', () => {
  it('requests and returns the versioned health contract', async () => {
    const fetcher = vi.fn(async () =>
      Response.json({
        status: 'ok',
        service: 'home-vision-api',
        version: '1.0.0',
      }),
    );
    const client = createApiClient({
      baseUrl: 'http://localhost:4000/',
      fetcher,
    });

    await expect(client.getHealth()).resolves.toEqual({
      status: 'ok',
      service: 'home-vision-api',
      version: '1.0.0',
    });
    expect(fetcher).toHaveBeenCalledWith(
      'http://localhost:4000/api/v1/health',
      expect.objectContaining({
        headers: { Accept: 'application/json' },
      }),
    );
  });

  it('surfaces the HTTP status when the API rejects a request', async () => {
    const fetcher = vi.fn(async () =>
      Response.json({ error: 'unavailable' }, { status: 503 }),
    );
    const client = createApiClient({
      baseUrl: 'http://localhost:4000',
      fetcher,
    });

    await expect(client.getHealth()).rejects.toEqual(
      new ApiRequestError(503, 'API request failed with status 503'),
    );
  });
});
