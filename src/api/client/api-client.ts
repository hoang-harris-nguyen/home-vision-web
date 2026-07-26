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
type CreateSessionOperation = operations["createSessionV1"];
type CreateSessionBody =
  CreateSessionOperation["requestBody"]["content"]["application/json"];
type CreateEmailVerificationRequestOperation =
  operations["createEmailVerificationRequestV1"];
type CreateEmailVerificationRequestBody =
  CreateEmailVerificationRequestOperation["requestBody"]["content"]["application/json"];
type CreatePasswordResetRequestOperation =
  operations["createPasswordResetRequestV1"];
type CreatePasswordResetRequestBody =
  CreatePasswordResetRequestOperation["requestBody"]["content"]["application/json"];
type ResetPasswordOperation = operations["resetPasswordV1"];
type ResetPasswordBody =
  ResetPasswordOperation["requestBody"]["content"]["application/json"];
type AuthActionAccepted =
  CreateEmailVerificationRequestOperation["responses"][202]["content"]["application/json"];
type PasswordResetCompleted =
  ResetPasswordOperation["responses"][200]["content"]["application/json"];
type SessionEnded =
  operations["deleteSessionV1"]["responses"][200]["content"]["application/json"];
type CreateProjectOperation = operations["createProjectV1"];
type CreateProjectBody =
  CreateProjectOperation["requestBody"]["content"]["application/json"];
type CreateProjectIdempotencyKey =
  CreateProjectOperation["parameters"]["header"]["Idempotency-Key"];
type ProjectFlowReadModel =
  CreateProjectOperation["responses"][201]["content"]["application/json"];
type GetProjectOperation = operations["getProjectV1"];
type GetProjectId = GetProjectOperation["parameters"]["path"]["projectId"];
type GetProjectReadModel =
  GetProjectOperation["responses"][200]["content"]["application/json"];
type SaveProjectHomeDnaDraftOperation =
  operations["saveProjectHomeDnaDraftV1"];
type SaveProjectHomeDnaDraftId =
  SaveProjectHomeDnaDraftOperation["parameters"]["path"]["projectId"];
type SaveProjectHomeDnaDraftBody =
  SaveProjectHomeDnaDraftOperation["requestBody"]["content"]["application/json"];
type HomeDnaDraftState =
  SaveProjectHomeDnaDraftOperation["responses"][200]["content"]["application/json"];
type SaveHomeDiscoveryAnswerOperation =
  operations["saveProjectHomeDiscoveryAnswerV1"];
type SaveHomeDiscoveryAnswerBody =
  SaveHomeDiscoveryAnswerOperation["requestBody"]["content"]["application/json"];
type AdvanceHomeDiscoveryOperation =
  operations["advanceProjectHomeDiscoveryV1"];
type AdvanceHomeDiscoveryBody =
  AdvanceHomeDiscoveryOperation["requestBody"]["content"]["application/json"];
type ConfirmProjectDiscoveryOperation =
  operations["confirmProjectDiscoveryV1"];
type ConfirmProjectDiscoveryId =
  ConfirmProjectDiscoveryOperation["parameters"]["path"]["projectId"];
type ConfirmProjectDiscoveryBody =
  ConfirmProjectDiscoveryOperation["requestBody"]["content"]["application/json"];
type HomeDiscovery =
  SaveHomeDiscoveryAnswerOperation["responses"][200]["content"]["application/json"];
type ConfirmProjectUnderstandingOperation =
  operations["confirmProjectUnderstandingV1"];
type ConfirmProjectUnderstandingId =
  ConfirmProjectUnderstandingOperation["parameters"]["path"]["projectId"];
type ConfirmProjectUnderstandingBody =
  ConfirmProjectUnderstandingOperation["requestBody"]["content"]["application/json"];
type ConfirmedUnderstanding =
  ConfirmProjectUnderstandingOperation["responses"][201]["content"]["application/json"];
type ListProjectsOperation = operations["listProjectsV1"];
type ListProjectsQuery = ListProjectsOperation["parameters"]["query"];
type ProjectPage =
  ListProjectsOperation["responses"][200]["content"]["application/json"];
type StartProjectAnalysisOperation = operations["startProjectAnalysisV1"];
type StartProjectAnalysisId =
  StartProjectAnalysisOperation["parameters"]["path"]["projectId"];
type StartProjectAnalysisIdempotencyKey =
  StartProjectAnalysisOperation["parameters"]["header"]["Idempotency-Key"];
type StartProjectAnalysisBody =
  StartProjectAnalysisOperation["requestBody"]["content"]["application/json"];
type JobResource =
  StartProjectAnalysisOperation["responses"][202]["content"]["application/json"];
type GetJobOperation = operations["getJobV1"];
type GetJobId = GetJobOperation["parameters"]["path"]["jobId"];
type SubmitResultFeedbackOperation =
  operations["submitProjectResultFeedbackV1"];
type SubmitResultFeedbackId =
  SubmitResultFeedbackOperation["parameters"]["path"]["projectId"];
type SubmitResultFeedbackBody =
  SubmitResultFeedbackOperation["requestBody"]["content"]["application/json"];
type ResultFeedback =
  SubmitResultFeedbackOperation["responses"][201]["content"]["application/json"];
type ConfirmOverallOperation = operations["confirmProjectOverallV1"];
type ConfirmOverallId =
  ConfirmOverallOperation["parameters"]["path"]["projectId"];
type ConfirmOverallBody =
  ConfirmOverallOperation["requestBody"]["content"]["application/json"];
type ProjectStateMutation =
  ConfirmOverallOperation["responses"][200]["content"]["application/json"];
type CreateChangeProposalOperation =
  operations["createProjectChangeProposalV1"];
type CreateChangeProposalId =
  CreateChangeProposalOperation["parameters"]["path"]["projectId"];
type CreateChangeProposalBody =
  CreateChangeProposalOperation["requestBody"]["content"]["application/json"];
type ChangeProposal =
  CreateChangeProposalOperation["responses"][201]["content"]["application/json"];
type ConfirmProjectChangeOperation = operations["confirmProjectChangeV1"];
type ConfirmProjectChangePath =
  ConfirmProjectChangeOperation["parameters"]["path"];
type ConfirmProjectChangeBody =
  ConfirmProjectChangeOperation["requestBody"]["content"]["application/json"];
type ConfirmProjectChangeIdempotencyKey =
  ConfirmProjectChangeOperation["parameters"]["header"]["Idempotency-Key"];
type ListProjectVersionsOperation = operations["listProjectVersionsV1"];
type ListProjectVersionsId =
  ListProjectVersionsOperation["parameters"]["path"]["projectId"];
type ListProjectVersionsQuery =
  ListProjectVersionsOperation["parameters"]["query"];
type ProjectVersionPage =
  ListProjectVersionsOperation["responses"][200]["content"]["application/json"];
type RestoreProjectVersionOperation = operations["restoreProjectVersionV1"];
type RestoreProjectVersionPath =
  RestoreProjectVersionOperation["parameters"]["path"];
type RestoreProjectVersionBody =
  RestoreProjectVersionOperation["requestBody"]["content"]["application/json"];
type RestoreProjectVersionIdempotencyKey =
  RestoreProjectVersionOperation["parameters"]["header"]["Idempotency-Key"];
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
    typeof value.account.displayName === "string" &&
    value.account.status === "ACTIVE" &&
    typeof value.expiresAt === "string" &&
    typeof value.csrfToken === "string"
  );
}

function isAuthActionAccepted(value: unknown): value is AuthActionAccepted {
  return isRecord(value) && value.accepted === true;
}

function isPasswordResetCompleted(value: unknown): value is PasswordResetCompleted {
  return (
    isRecord(value) &&
    value.completed === true &&
    value.sessionsRevoked === true
  );
}

function isSessionEnded(value: unknown): value is SessionEnded {
  return isRecord(value) && value.ended === true;
}

function isProjectFlowReadModel(
  value: unknown,
): value is ProjectFlowReadModel & GetProjectReadModel {
  if (
    !isRecord(value) ||
    !isRecord(value.project) ||
    !isRecord(value.permissions) ||
    !isHomeDnaDraftState(value.intake) ||
    !isRecord(value.entitlement)
  ) {
    return false;
  }

  return (
    typeof value.project.id === "string" &&
    typeof value.project.name === "string" &&
    typeof value.project.homeType === "string" &&
    typeof value.project.stage === "string" &&
    typeof value.project.optimisticVersion === "number" &&
    typeof value.permissions.canEdit === "boolean" &&
    typeof value.permissions.canGenerate === "boolean" &&
    typeof value.permissions.canInvite === "boolean" &&
    Array.isArray(value.versions) &&
    (value.activeJob === null || isRecord(value.activeJob)) &&
    (value.result === null || isRecord(value.result)) &&
    (value.activeChangeProposal === null || isRecord(value.activeChangeProposal)) &&
    (value.privateReview === null || isRecord(value.privateReview))
  );
}

function isHomeDnaDraftState(value: unknown): value is HomeDnaDraftState {
  if (
    !isRecord(value) ||
    !isRecord(value.draft) ||
    !isRecord(value.completion) ||
    !isRecord(value.resumePosition) ||
    !isHomeDiscovery(value.discovery) ||
    !Array.isArray(value.followups)
  ) {
    return false;
  }
  const completionValues = new Set([
    "NOT_STARTED",
    "IN_PROGRESS",
    "COMPLETE",
  ]);
  const completion = value.completion;
  const completionKeys = [
    "family",
    "lifestyle",
    "priorities",
    "site",
    "review",
  ];
  const resume = value.resumePosition;

  return (
    completionKeys.every((key) => {
      const status = completion[key];
      return typeof status === "string" && completionValues.has(status);
    }) &&
    typeof resume.stage === "string" &&
    typeof resume.prioritySubstep === "string" &&
    typeof resume.siteSubstep === "string" &&
    typeof resume.view === "string" &&
    Number.isInteger(resume.followupIndex) &&
    value.followups.every(
      (followup) =>
        isRecord(followup) &&
        typeof followup.id === "string" &&
        typeof followup.title === "string" &&
        typeof followup.reason === "string",
    ) &&
    (value.confirmedSnapshotId === null ||
      typeof value.confirmedSnapshotId === "string") &&
    Number.isInteger(value.optimisticVersion) &&
    typeof value.savedAt === "string" &&
    Number.isFinite(Date.parse(value.savedAt))
  );
}

function isHomeDiscovery(value: unknown): value is HomeDiscovery {
  if (
    !isRecord(value) ||
    value.schemaVersion !== 2 ||
    !Number.isInteger(value.currentLayer) ||
    !Array.isArray(value.questions) ||
    !Array.isArray(value.answers) ||
    !(value.synthesis === null || isHomeDiscoverySynthesis(value.synthesis))
  ) {
    return false;
  }
  return (
    typeof value.status === "string" &&
    value.questions.every(
      (question) =>
        isRecord(question) &&
        typeof question.id === "string" &&
        typeof question.prompt === "string" &&
        typeof question.purpose === "string" &&
        Array.isArray(question.options) &&
        question.options.every(
          (option) =>
            isRecord(option) &&
            typeof option.id === "string" &&
            typeof option.label === "string",
        ),
    ) &&
    value.answers.every(
      (answer) =>
        isRecord(answer) &&
        typeof answer.id === "string" &&
        typeof answer.questionId === "string" &&
        isStringArray(answer.selectedOptionIds) &&
        (answer.otherText === undefined ||
          typeof answer.otherText === "string"),
    )
  );
}

function isHomeDiscoverySynthesis(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.profile === "string" &&
    isStringArray(value.meaningfulMoments) &&
    isStringArray(value.coreNeeds) &&
    isStringArray(value.priorities) &&
    isStringArray(value.tensions) &&
    isStringArray(value.designPrinciples) &&
    isStringArray(value.experienceDirections) &&
    isStringArray(value.openQuestions) &&
    (value.confidence === "LOW" ||
      value.confidence === "MEDIUM" ||
      value.confidence === "HIGH") &&
    isStringArray(value.evidenceAnswerIds)
  );
}

function isConfirmedUnderstanding(
  value: unknown,
): value is ConfirmedUnderstanding {
  return (
    isRecord(value) &&
    typeof value.snapshotId === "string" &&
    Number.isInteger(value.schemaVersion) &&
    isRecord(value.answers) &&
    value.projectStage === "UNDERSTANDING_REVIEW" &&
    Number.isInteger(value.optimisticVersion) &&
    typeof value.confirmedAt === "string" &&
    Number.isFinite(Date.parse(value.confirmedAt))
  );
}

function isProjectPage(value: unknown): value is ProjectPage {
  if (!isRecord(value) || !Array.isArray(value.items) || !isRecord(value.pageInfo)) {
    return false;
  }
  const projectStages = new Set([
    "READINESS",
    "HOME_DNA_DRAFT",
    "UNDERSTANDING_REVIEW",
    "ANALYSIS_PENDING",
    "ANALYSIS_RUNNING",
    "LIGHT_RESULT_READY",
    "OVERALL_CONFIRMED",
    "CHANGE_DRAFT",
    "CHANGE_PREVIEW",
    "VERSION_GENERATING",
    "VERSION_READY",
    "PRIVATE_REVIEW",
    "COMPLETED",
    "PAUSED",
  ]);
  const homeTypes = new Set([
    "townhouse",
    "villa",
    "apartment",
    "renovation",
    "other",
  ]);
  const validItems = value.items.every(
    (item) =>
      isRecord(item) &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.homeType === "string" &&
      homeTypes.has(item.homeType) &&
      typeof item.stage === "string" &&
      projectStages.has(item.stage) &&
      Number.isInteger(item.optimisticVersion) &&
      typeof item.createdAt === "string" &&
      Number.isFinite(Date.parse(item.createdAt)) &&
      typeof item.updatedAt === "string" &&
      Number.isFinite(Date.parse(item.updatedAt)),
  );
  const { itemCount, hasNextPage, nextCursor } = value.pageInfo;
  return (
    validItems &&
    Number.isInteger(itemCount) &&
    itemCount === value.items.length &&
    typeof hasNextPage === "boolean" &&
    (nextCursor === null || typeof nextCursor === "string")
  );
}

function isProjectVersionPage(value: unknown): value is ProjectVersionPage {
  if (!isRecord(value) || !Array.isArray(value.data) || !isRecord(value.pageInfo)) {
    return false;
  }
  const validVersions = value.data.every(
    (version) =>
      isRecord(version) &&
      typeof version.id === "string" &&
      typeof version.projectId === "string" &&
      Number.isInteger(version.versionNumber) &&
      typeof version.label === "string" &&
      typeof version.isCurrent === "boolean" &&
      isStringArray(version.changed) &&
      isStringArray(version.retained) &&
      typeof version.createdAt === "string" &&
      Number.isFinite(Date.parse(version.createdAt)) &&
      (version.restoredFromProjectVersionId === null ||
        typeof version.restoredFromProjectVersionId === "string") &&
      Number.isInteger(version.schemaVersion) &&
      isRecord(version.result) &&
      typeof version.result.id === "string" &&
      version.result.projectVersionId === version.id &&
      typeof version.result.conceptSummary === "string" &&
      Array.isArray(version.result.recommendations) &&
      isRecord(version.result.insight) &&
      isRecord(version.result.diagram) &&
      isStringArray(version.result.assumptions) &&
      isStringArray(version.result.professionalChecks) &&
      (version.result.ahaDecision === null ||
        version.result.ahaDecision === "YES_NEW_DECISION" ||
        version.result.ahaDecision === "NO_NEW_VALUE") &&
      typeof version.result.createdAt === "string" &&
      Number.isFinite(Date.parse(version.result.createdAt)),
  );
  const { itemCount, hasNextPage, nextCursor } = value.pageInfo;
  return (
    validVersions &&
    Number.isInteger(itemCount) &&
    itemCount === value.data.length &&
    typeof hasNextPage === "boolean" &&
    (nextCursor === null || typeof nextCursor === "string")
  );
}

function isJobResource(value: unknown): value is JobResource {
  if (!isRecord(value)) return false;
  const statuses = new Set([
    "PENDING",
    "LEASED",
    "RUNNING",
    "RETRY_SCHEDULED",
    "SUCCEEDED",
    "FAILED",
    "CANCELLED",
  ]);
  const steps = new Set([
    "QUEUED",
    "SYNTHESIZING_HOME_DNA",
    "CHECKING_CONFLICTS",
    "CHECKING_BOUNDARIES",
    "GENERATING_VERSION",
    "COMPLETED",
  ]);
  const nullableIds = ["projectId", "projectVersionId", "resultResourceId"];
  const failure = value.failure;

  return (
    typeof value.id === "string" &&
    (value.type === "ANALYSIS" || value.type === "CHANGE_GENERATION") &&
    typeof value.status === "string" &&
    statuses.has(value.status) &&
    typeof value.step === "string" &&
    steps.has(value.step) &&
    nullableIds.every(
      (key) => value[key] === null || typeof value[key] === "string",
    ) &&
    (failure === null ||
      (isRecord(failure) &&
        typeof failure.code === "string" &&
        typeof failure.message === "string" &&
        typeof failure.isRetryable === "boolean")) &&
    Number.isInteger(value.attempt) &&
    Number.isInteger(value.maxAttempts) &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt)) &&
    (value.completedAt === null ||
      (typeof value.completedAt === "string" &&
        Number.isFinite(Date.parse(value.completedAt))))
  );
}

function isResultFeedback(value: unknown): value is ResultFeedback {
  return (
    isRecord(value) &&
    typeof value.projectVersionId === "string" &&
    (value.ahaDecision === "YES_NEW_DECISION" ||
      value.ahaDecision === "NO_NEW_VALUE") &&
    typeof value.recordedAt === "string" &&
    Number.isFinite(Date.parse(value.recordedAt))
  );
}

function isChangeProposal(value: unknown): value is ChangeProposal {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.projectId === "string" &&
    typeof value.baseProjectVersionId === "string" &&
    ["SMALL", "MEDIUM", "FOUNDATIONAL"].includes(String(value.scope)) &&
    [
      "BOUNDED_PREFERENCE_ADJUSTMENT",
      "LAYOUT_RELATIONSHIP_ADJUSTMENT",
      "SPATIAL_PROGRAM_CHANGE",
      "LOCKED_CONSTRAINT_CONFLICT",
      "INSUFFICIENT_INFORMATION",
      "OTHER_REVIEW_REQUIRED",
    ].includes(String(value.reasonCode)) &&
    isStringArray(value.changed) &&
    isStringArray(value.retained) &&
    isStringArray(value.impacts) &&
    isStringArray(value.uncertainties) &&
    ["CONSUME_ON_SUCCESS", "NO_QUOTA_FOR_REBRIEF"].includes(
      String(value.quotaEffect),
    ) &&
    typeof value.canConfirm === "boolean" &&
    Array.isArray(value.rebriefGroups) &&
    value.rebriefGroups.every((group) =>
      ["family", "lifestyle", "priorities", "site", "review"].includes(
        String(group),
      ),
    ) &&
    typeof value.previewVersion === "string" &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt))
  );
}

function isProjectStateMutation(
  value: unknown,
): value is ProjectStateMutation {
  if (!isRecord(value)) return false;
  const hasCanonicalResumeTarget =
    value.stage === "PAUSED"
      ? value.pausedResumeTarget === "LIGHT_RESULT_READY"
      : value.stage === "OVERALL_CONFIRMED" &&
        value.pausedResumeTarget === null;
  return (
    typeof value.projectId === "string" &&
    (value.stage === "OVERALL_CONFIRMED" || value.stage === "PAUSED") &&
    Number.isInteger(value.optimisticVersion) &&
    typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt)) &&
    hasCanonicalResumeTarget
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

async function readProjectResponse(
  response: Response,
  expectedStatus: 200 | 201,
  sentRequestId: string,
): Promise<ProjectFlowReadModel & GetProjectReadModel> {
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
  if (response.status !== expectedStatus) {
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
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  if (!isProjectFlowReadModel(value)) {
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  return value;
}

async function readProjectPageResponse(
  response: Response,
  sentRequestId: string,
): Promise<ProjectPage> {
  const responseRequestId = response.headers.get("X-Request-Id");
  const requestId = isRequestId(responseRequestId)
    ? responseRequestId
    : sentRequestId;
  if (!response.ok) {
    const envelope = await readErrorEnvelope(response);
    throw new ApiRequestError(
      response.status,
      envelope?.error.message ?? `API request failed with status ${response.status}`,
      {
        requestId,
        code: envelope?.error.code,
        details: envelope?.error.details,
      },
    );
  }
  if (response.status !== 200) {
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
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  if (!isProjectPage(value)) {
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  return value;
}

async function readProjectVersionPageResponse(
  response: Response,
  sentRequestId: string,
): Promise<ProjectVersionPage> {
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
  if (response.status !== 200) {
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
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  if (!isProjectVersionPage(value)) {
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  return value;
}

async function readAnalysisJobResponse(
  response: Response,
  expectedStatus: 200 | 202,
  sentRequestId: string,
): Promise<JobResource> {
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
  if (response.status !== expectedStatus) {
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
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  if (!isJobResource(value)) {
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  return value;
}

async function readResultDecisionResponse<T>(
  response: Response,
  expectedStatus: 200 | 201,
  sentRequestId: string,
  validate: (value: unknown) => value is T,
): Promise<T> {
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
  if (response.status !== expectedStatus) {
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
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  if (!validate(value)) {
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  return value;
}

async function readHomeDnaDraftStateResponse(
  response: Response,
  sentRequestId: string,
): Promise<HomeDnaDraftState> {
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
  if (response.status !== 200) {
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
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  if (!isHomeDnaDraftState(value)) {
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  return value;
}

async function readConfirmedUnderstandingResponse(
  response: Response,
  sentRequestId: string,
): Promise<ConfirmedUnderstanding> {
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
  if (response.status !== 201) {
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
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  if (!isConfirmedUnderstanding(value)) {
    throw new ApiRequestError(response.status, "Invalid API response body", {
      requestId,
    });
  }
  return value;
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
      if (response.status === 401) csrfToken = undefined;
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

  async function requestAction(
    path: string,
    body: object,
    options: { signal?: AbortSignal } = {},
  ): Promise<AuthActionAccepted> {
    const sentRequestId = createSafeRequestId(requestIdFactory);
    const response = await fetcher(`${normalizedBaseUrl}${path}`, {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Request-Id": sentRequestId,
      },
      body: JSON.stringify(body),
      signal: options.signal,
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
      throw new ApiRequestError(response.status, "Invalid API response body", {
        requestId,
      });
    }
    if (!isAuthActionAccepted(value)) {
      throw new ApiRequestError(response.status, "Invalid API response body", {
        requestId,
      });
    }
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
        if (response.status === 401) csrfToken = undefined;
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

    async requestEmailVerification(
      body: CreateEmailVerificationRequestBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<AuthActionAccepted> {
      return requestAction(
        "/api/v1/auth/email-verification-requests",
        body,
        options,
      );
    },

    async createSession(
      body: CreateSessionBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<AuthSession> {
      return requestSession(
        "/api/v1/auth/sessions",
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

    async endSession(
      options: { signal?: AbortSignal } = {},
    ): Promise<SessionEnded> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(`${normalizedBaseUrl}/api/v1/auth/session`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "X-CSRF-Token": csrfToken,
          "X-Request-Id": sentRequestId,
        },
        signal: options.signal,
      });
      const responseRequestId = response.headers.get("X-Request-Id");
      const requestId = isRequestId(responseRequestId)
        ? responseRequestId
        : sentRequestId;
      if (!response.ok) {
        if (response.status === 401) csrfToken = undefined;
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
      if (response.status !== 200) {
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
        throw new ApiRequestError(response.status, "Invalid API response body", {
          requestId,
        });
      }
      if (!isSessionEnded(value)) {
        throw new ApiRequestError(response.status, "Invalid API response body", {
          requestId,
        });
      }
      csrfToken = undefined;
      return value;
    },

    async requestPasswordReset(
      body: CreatePasswordResetRequestBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<AuthActionAccepted> {
      return requestAction("/api/v1/auth/password-reset-requests", body, options);
    },

    async resetPassword(
      body: ResetPasswordBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<PasswordResetCompleted> {
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(`${normalizedBaseUrl}/api/v1/auth/password-resets`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-Request-Id": sentRequestId,
        },
        body: JSON.stringify(body),
        signal: options.signal,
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
      if (response.status !== 200) {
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
        throw new ApiRequestError(response.status, "Invalid API response body", {
          requestId,
        });
      }
      if (!isPasswordResetCompleted(value)) {
        throw new ApiRequestError(response.status, "Invalid API response body", {
          requestId,
        });
      }
      csrfToken = undefined;
      return value;
    },

    async createProject(
      body: CreateProjectBody,
      options: {
        idempotencyKey: CreateProjectIdempotencyKey;
        signal?: AbortSignal;
      },
    ): Promise<ProjectFlowReadModel> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(`${normalizedBaseUrl}/api/v1/projects`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "Idempotency-Key": options.idempotencyKey,
          "X-CSRF-Token": csrfToken,
          "X-Request-Id": sentRequestId,
        },
        body: JSON.stringify(body),
        signal: options.signal,
      });
      if (response.status === 401) csrfToken = undefined;
      return readProjectResponse(response, 201, sentRequestId);
    },

    async getProject(
      projectId: GetProjectId,
      options: { signal?: AbortSignal } = {},
    ): Promise<GetProjectReadModel> {
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "X-Request-Id": sentRequestId,
          },
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readProjectResponse(response, 200, sentRequestId);
    },

    async saveProjectHomeDnaDraft(
      projectId: SaveProjectHomeDnaDraftId,
      body: SaveProjectHomeDnaDraftBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<HomeDnaDraftState> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/intake`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readHomeDnaDraftStateResponse(response, sentRequestId);
    },

    async saveProjectHomeDiscoveryAnswer(
      projectId: string,
      questionId: string,
      body: SaveHomeDiscoveryAnswerBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<HomeDiscovery> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/discovery/answers/${encodeURIComponent(questionId)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readResultDecisionResponse(
        response,
        200,
        sentRequestId,
        isHomeDiscovery,
      );
    },

    async advanceProjectHomeDiscovery(
      projectId: string,
      body: AdvanceHomeDiscoveryBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<HomeDiscovery> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/discovery/advance`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readResultDecisionResponse(
        response,
        200,
        sentRequestId,
        isHomeDiscovery,
      );
    },

    async confirmProjectUnderstanding(
      projectId: ConfirmProjectUnderstandingId,
      body: ConfirmProjectUnderstandingBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<ConfirmedUnderstanding> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/confirm-understanding`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readConfirmedUnderstandingResponse(response, sentRequestId);
    },

    async confirmProjectDiscovery(
      projectId: ConfirmProjectDiscoveryId,
      body: ConfirmProjectDiscoveryBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<ConfirmedUnderstanding> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/discovery/confirm`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readConfirmedUnderstandingResponse(response, sentRequestId);
    },

    async listProjects(
      query: ListProjectsQuery = {},
      options: { signal?: AbortSignal } = {},
    ): Promise<ProjectPage> {
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const search = new URLSearchParams();
      if (query.limit !== undefined) search.set("limit", String(query.limit));
      if (query.cursor !== undefined) search.set("cursor", query.cursor);
      const suffix = search.size > 0 ? `?${search.toString()}` : "";
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects${suffix}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "X-Request-Id": sentRequestId,
          },
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readProjectPageResponse(response, sentRequestId);
    },

    async startProjectAnalysis(
      projectId: StartProjectAnalysisId,
      body: StartProjectAnalysisBody,
      options: {
        idempotencyKey: StartProjectAnalysisIdempotencyKey;
        signal?: AbortSignal;
      },
    ): Promise<JobResource> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/analysis-jobs`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "Idempotency-Key": options.idempotencyKey,
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readAnalysisJobResponse(response, 202, sentRequestId);
    },

    async getJob(
      jobId: GetJobId,
      options: { signal?: AbortSignal } = {},
    ): Promise<JobResource> {
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/jobs/${encodeURIComponent(jobId)}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "X-Request-Id": sentRequestId,
          },
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readAnalysisJobResponse(response, 200, sentRequestId);
    },

    async submitProjectResultFeedback(
      projectId: SubmitResultFeedbackId,
      body: SubmitResultFeedbackBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<ResultFeedback> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/result-feedback`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readResultDecisionResponse(
        response,
        201,
        sentRequestId,
        isResultFeedback,
      );
    },

    async confirmProjectOverall(
      projectId: ConfirmOverallId,
      body: ConfirmOverallBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<ProjectStateMutation> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/confirm-overall`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readResultDecisionResponse(
        response,
        200,
        sentRequestId,
        isProjectStateMutation,
      );
    },

    async createProjectChangeProposal(
      projectId: CreateChangeProposalId,
      body: CreateChangeProposalBody,
      options: { signal?: AbortSignal } = {},
    ): Promise<ChangeProposal> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/change-proposals`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readResultDecisionResponse(
        response,
        201,
        sentRequestId,
        isChangeProposal,
      );
    },

    async confirmProjectChange(
      projectId: ConfirmProjectChangePath["projectId"],
      changeId: ConfirmProjectChangePath["changeId"],
      body: ConfirmProjectChangeBody,
      options: {
        idempotencyKey: ConfirmProjectChangeIdempotencyKey;
        signal?: AbortSignal;
      },
    ): Promise<JobResource> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/changes/${encodeURIComponent(changeId)}/confirm`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "Idempotency-Key": options.idempotencyKey,
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readAnalysisJobResponse(response, 202, sentRequestId);
    },

    async listProjectVersions(
      projectId: ListProjectVersionsId,
      query: ListProjectVersionsQuery = {},
      options: { signal?: AbortSignal } = {},
    ): Promise<ProjectVersionPage> {
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const search = new URLSearchParams();
      if (query.limit !== undefined) search.set("limit", String(query.limit));
      if (query.cursor !== undefined) search.set("cursor", query.cursor);
      const suffix = search.size > 0 ? `?${search.toString()}` : "";
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/versions${suffix}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "X-Request-Id": sentRequestId,
          },
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readProjectVersionPageResponse(response, sentRequestId);
    },

    async restoreProjectVersion(
      projectId: RestoreProjectVersionPath["projectId"],
      projectVersionId: RestoreProjectVersionPath["projectVersionId"],
      body: RestoreProjectVersionBody,
      options: {
        idempotencyKey: RestoreProjectVersionIdempotencyKey;
        signal?: AbortSignal;
      },
    ): Promise<ProjectFlowReadModel> {
      if (!csrfToken) {
        throw new ApiRequestError(401, "Authentication required", {
          requestId: createSafeRequestId(requestIdFactory),
          code: "AUTHENTICATION_REQUIRED",
        });
      }
      const sentRequestId = createSafeRequestId(requestIdFactory);
      const response = await fetcher(
        `${normalizedBaseUrl}/api/v1/projects/${encodeURIComponent(projectId)}/versions/${encodeURIComponent(projectVersionId)}/restore`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "Idempotency-Key": options.idempotencyKey,
            "X-CSRF-Token": csrfToken,
            "X-Request-Id": sentRequestId,
          },
          body: JSON.stringify(body),
          signal: options.signal,
        },
      );
      if (response.status === 401) csrfToken = undefined;
      return readProjectResponse(response, 200, sentRequestId);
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

export type ApiClient = ReturnType<typeof createApiClient>;
