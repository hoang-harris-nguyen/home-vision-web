import type { components } from '../generated/schema';

type HealthStatus = components['schemas']['HealthStatusDto'];
type Fetcher = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export function createApiClient({
  baseUrl,
  fetcher = fetch,
}: {
  baseUrl: string;
  fetcher?: Fetcher;
}) {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

  return {
    async getHealth(): Promise<HealthStatus> {
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/health`,
        {
          headers: { Accept: 'application/json' },
        },
      );

      if (!response.ok) {
        throw new ApiRequestError(
          response.status,
          `API request failed with status ${response.status}`,
        );
      }

      return (await response.json()) as HealthStatus;
    },
  };
}
