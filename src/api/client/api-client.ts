import type { components, operations } from "../generated/schema";

type HealthStatus = components["schemas"]["HealthStatusDto"];
type CreateRegistrationOperation = operations["createRegistrationV1"];
type CreateRegistrationBody =
  CreateRegistrationOperation["requestBody"]["content"]["application/json"];
type RegistrationAccepted =
  CreateRegistrationOperation["responses"][202]["content"]["application/json"];
type VerifyEmailOperation = operations["verifyEmailV1"];
type VerifyEmailBody =
  VerifyEmailOperation["requestBody"]["content"]["application/json"];
type AuthSession =
  VerifyEmailOperation["responses"][200]["content"]["application/json"];
type ApiErrorEnvelope = components["schemas"]["ApiErrorResponseDto"];
type ApiErrorCode = ApiErrorEnvelope["error"]["code"];
type ApiErrorDetails = ApiErrorEnvelope["error"]["details"];
type Fetcher = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

const requestIdPattern = /^[A-Za-z0-9._:-]{1,128}$/;
const apiErrorCodes: Record<ApiErrorCode, true> = {
  BAD_REQUEST: true,
  VALIDATION_ERROR: true,
  UNAUTHORIZED: true,
  FORBIDDEN: true,
  RESOURCE_NOT_FOUND: true,
  IDEMPOTENCY_KEY_REQUIRED: true,
  IDEMPOTENCY_CONFLICT: true,
  PROJECT_VERSION_CONFLICT: true,
  PROJECT_LIFECYCLE_CONFLICT: true,
  INTAKE_VALIDATION_FAILED: true,
  UNDERSTANDING_NOT_CONFIRMED: true,
  ANALYSIS_ALREADY_RUNNING: true,
  ANALYSIS_INPUT_UNSUPPORTED: true,
  ANALYSIS_FAILED_RETRYABLE: true,
  CHANGE_FOUNDATIONAL_REBRIEF_REQUIRED: true,
  CHANGE_PREVIEW_STALE: true,
  CONSTRAINT_RETENTION_FAILED: true,
  QUOTA_EXHAUSTED: true,
  REVIEW_LINK_UNAVAILABLE: true,
  REVIEW_RESPONSE_ALREADY_SUBMITTED: true,
  INTERNAL_ERROR: true,
  NOT_IMPLEMENTED: true,
  INVALID_CREDENTIALS: true,
  INVALID_OR_EXPIRED_AUTH_TOKEN: true,
  AUTH_RATE_LIMITED: true,
  AUTHENTICATION_REQUIRED: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRequestId(value: unknown): value is string {
  return typeof value === "string" && requestIdPattern.test(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isApiErrorDetails(
  value: unknown,
): value is NonNullable<ApiErrorDetails> {
  if (!isRecord(value)) return false;

  const optionalNumbers = [
    "expectedVersion",
    "currentVersion",
    "retryAfterSeconds",
  ];
  if (
    optionalNumbers.some(
      (key) => value[key] !== undefined && typeof value[key] !== "number",
    )
  ) {
    return false;
  }
  if (value.resourceId !== undefined && typeof value.resourceId !== "string") {
    return false;
  }
  if (value.reasonCodes !== undefined && !isStringArray(value.reasonCodes)) {
    return false;
  }
  if (
    value.fieldErrors !== undefined &&
    (!Array.isArray(value.fieldErrors) ||
      !value.fieldErrors.every(
        (item) =>
          isRecord(item) &&
          typeof item.field === "string" &&
          typeof item.reasonCode === "string",
      ))
  ) {
    return false;
  }

  return true;
}

function isApiErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  if (!isRecord(value) || !isRecord(value.error)) return false;
  const { code, message, requestId, details } = value.error;

  return (
    typeof code === "string" &&
    Object.hasOwn(apiErrorCodes, code) &&
    typeof message === "string" &&
    isRequestId(requestId) &&
    (details === undefined || isApiErrorDetails(details))
  );
}

function isRegistrationAccepted(value: unknown): value is RegistrationAccepted {
  return isRecord(value) && value.status === "VERIFICATION_REQUIRED";
}

function isAuthSession(value: unknown): value is AuthSession {
  return (
    isRecord(value) &&
    isRecord(value.account) &&
    typeof value.account.id === "string" &&
    typeof value.account.email === "string" &&
    value.account.status === "ACTIVE" &&
    typeof value.expiresAt === "string" &&
    typeof value.csrfToken === "string"
  );
}

async function readErrorEnvelope(
  response: Response,
): Promise<ApiErrorEnvelope | undefined> {
  try {
    const value: unknown = await response.json();
    return isApiErrorEnvelope(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

function createSafeRequestId(factory: () => string): string {
  const candidate = factory();
  return isRequestId(candidate) ? candidate : globalThis.crypto.randomUUID();
}

export class ApiRequestError extends Error {
  public readonly code: ApiErrorCode | undefined;
  public readonly requestId: string;
  public readonly details: ApiErrorDetails;

  constructor(
    public readonly status: number,
    message: string,
    context: {
      code?: ApiErrorCode;
      requestId: string;
      details?: ApiErrorDetails;
    },
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.code = context.code;
    this.requestId = context.requestId;
    this.details = context.details;
  }
}

export function createApiClient({
  baseUrl,
  fetcher = fetch,
  requestIdFactory = () => globalThis.crypto.randomUUID(),
}: {
  baseUrl: string;
  fetcher?: Fetcher;
  requestIdFactory?: () => string;
}) {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
  let csrfToken: string | undefined;

  async function requestSession(
    path: string,
    init: RequestInit,
    expectedStatus: number,
  ): Promise<AuthSession> {
    const sentRequestId = createSafeRequestId(requestIdFactory);
    const response = await fetcher(`${normalizedBaseUrl}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        "X-Request-Id": sentRequestId,
        ...(init.headers ?? {}),
      },
    });
    const responseRequestId = response.headers.get("X-Request-Id");
    const requestId = isRequestId(responseRequestId)
      ? responseRequestId
      : sentRequestId;
    if (!response.ok) {
      const envelope = await readErrorEnvelope(response);
      throw new ApiRequestError(
        response.status,
        envelope?.error.message ??
          `API request failed with status ${response.status}`,
        {
          requestId,
          code: envelope?.error.code,
          details: envelope?.error.details,
        },
      );
    }
    if (response.status !== expectedStatus)
      throw new ApiRequestError(
        response.status,
        `Unexpected API response status ${response.status}`,
        { requestId },
      );
    let value: unknown;
    try {
      value = await response.json();
    } catch {
      throw new ApiRequestError(response.status, "Invalid API response body", {
        requestId,
      });
    }
    if (!isAuthSession(value))
      throw new ApiRequestError(response.status, "Invalid API response body", {
        requestId,
      });
    csrfToken = value.csrfToken;
    return value;
  }

  return {
    async createRegistration(
      body: CreateRegistrationBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<RegistrationAccepted> {
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/auth/registrations`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );

      if (!response.ok) {
        const envelope = await readErrorEnvelope(response);
        const responseRequestId = response.headers.get("X-Request-Id");
        const requestId = isRequestId(responseRequestId)
          ? responseRequestId
          : sentRequestId;
        throw new ApiRequestError(
          response.status,
          envelope?.error.message ??
            `API request failed with status ${response.status}`,
          {
            requestId,
            code: envelope?.error.code,
            details: envelope?.error.details,
          },
        );
      }

      const responseRequestId = response.headers.get("X-Request-Id");
      const requestId = isRequestId(responseRequestId)
        ? responseRequestId
        : sentRequestId;
      if (response.status !== 202) {
        throw new ApiRequestError(
          response.status,
          `Unexpected API response status ${response.status}`,
          { requestId },
        );
      }

      let value: unknown;
      try {
        value = await response.json();
      } catch {
        throw new ApiRequestError(
          response.status,
          "Invalid API response body",
          {
            requestId,
          },
        );
      }
      if (!isRegistrationAccepted(value)) {
        throw new ApiRequestError(
          response.status,
          "Invalid API response body",
          {
            requestId,
          },
        );
      }

      return value;
    },

    async verifyEmail(
      body: VerifyEmailBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<AuthSession> {
      return requestSession(
        "/api/v1/auth/email-verifications",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: options.signal,
        },
        200,
      );
    },

    async getSession(
      options: { signal?: AbortSignal } = {},
    ): Promise<AuthSession> {
      return requestSession(
        "/api/v1/auth/session",
        { method: "GET", signal: options.signal },
        200,
      );
    },

    getCsrfToken(): string | undefined {
      return csrfToken;
    },

    async getHealth(
      options: { signal?: AbortSignal } = {},
    ): Promise<HealthStatus> {
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(`${normalizedBaseUrl}/api/v1/health`, {
        headers: {
          Accept: "application/json",
          "X-Request-Id": sentRequestId,
        },
        signal: options.signal,
      });

      if (!response.ok) {
        const envelope = await readErrorEnvelope(response);
        const responseRequestId = response.headers.get("X-Request-Id");
        const requestId = isRequestId(responseRequestId)
          ? responseRequestId
          : sentRequestId;

        throw new ApiRequestError(
          response.status,
          envelope?.error.message ??
            `API request failed with status ${response.status}`,
          {
            requestId,
            code: envelope?.error.code,
            details: envelope?.error.details,
          },
        );
      }

      return (await response.json()) as HealthStatus;
    },
  };
}
