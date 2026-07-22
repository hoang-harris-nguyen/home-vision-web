import { describe, expectTypeOf, it } from "vitest";
import type { components, operations } from "./generated/schema";

type ProjectFlowReadModel = components["schemas"]["ProjectFlowReadModelDto"];
type IsOptional<T, Key extends keyof T> = object extends Pick<T, Key>
  ? true
  : false;

describe("generated Phase 0 API contract", () => {
  it("keeps active change proposal required and nullable", () => {
    expectTypeOf<
      IsOptional<ProjectFlowReadModel, "activeChangeProposal">
    >().toEqualTypeOf<false>();
    expectTypeOf<ProjectFlowReadModel["activeChangeProposal"]>().toEqualTypeOf<
      components["schemas"]["ChangeProposalDto"] | null
    >();
  });

  it("uses the canonical nullable paused resume target", () => {
    expectTypeOf<
      IsOptional<ProjectFlowReadModel, "pausedResumeTarget">
    >().toEqualTypeOf<false>();
    expectTypeOf<ProjectFlowReadModel["pausedResumeTarget"]>().toEqualTypeOf<
      "LIGHT_RESULT_READY" | null
    >();
  });

  it("requires expectedVersion in the revoke invitation request body", () => {
    type RevokeBody = NonNullable<
      operations["revokeProjectReviewInvitationV1"]["requestBody"]
    >["content"]["application/json"];

    expectTypeOf<RevokeBody>().toEqualTypeOf<
      components["schemas"]["RevokeReviewInvitationRequestDto"]
    >();
    expectTypeOf<IsOptional<RevokeBody, "expectedVersion">>().toEqualTypeOf<false>();
    expectTypeOf<RevokeBody["expectedVersion"]>().toEqualTypeOf<number>();
  });
});

describe("generated Phase 4 analysis contract", () => {
  it("keeps start and poll transport types generated from OpenAPI", () => {
    type Start = operations["startProjectAnalysisV1"];
    type Poll = operations["getJobV1"];

    expectTypeOf<
      Start["requestBody"]["content"]["application/json"]
    >().toEqualTypeOf<components["schemas"]["StartAnalysisRequestDto"]>();
    expectTypeOf<
      Start["responses"][202]["content"]["application/json"]
    >().toEqualTypeOf<components["schemas"]["JobDto"]>();
    expectTypeOf<
      Poll["responses"][200]["content"]["application/json"]
    >().toEqualTypeOf<components["schemas"]["JobDto"]>();
  });
});

describe("generated Auth interface contract", () => {
  it("contains the exact eight Auth operation IDs", () => {
    type AuthOperationId = Extract<
      keyof operations,
      | "createRegistrationV1"
      | "createEmailVerificationRequestV1"
      | "verifyEmailV1"
      | "createSessionV1"
      | "getSessionV1"
      | "deleteSessionV1"
      | "createPasswordResetRequestV1"
      | "resetPasswordV1"
    >;

    expectTypeOf<AuthOperationId>().toEqualTypeOf<
      | "createRegistrationV1"
      | "createEmailVerificationRequestV1"
      | "verifyEmailV1"
      | "createSessionV1"
      | "getSessionV1"
      | "deleteSessionV1"
      | "createPasswordResetRequestV1"
      | "resetPasswordV1"
    >();
  });

  it("uses generated registration request and accepted response DTOs", () => {
    type RegistrationBody =
      operations["createRegistrationV1"]["requestBody"]["content"]["application/json"];
    type RegistrationResponse =
      operations["createRegistrationV1"]["responses"][202]["content"]["application/json"];

    expectTypeOf<RegistrationBody>().toEqualTypeOf<
      components["schemas"]["CreateRegistrationDto"]
    >();
    expectTypeOf<RegistrationResponse>().toEqualTypeOf<
      components["schemas"]["RegistrationAcceptedDto"]
    >();
    expectTypeOf<RegistrationResponse["status"]>().toEqualTypeOf<
      "VERIFICATION_REQUIRED"
    >();
  });

  it("keeps the authenticated session account, expiry, and CSRF token required", () => {
    type SessionResponse =
      operations["getSessionV1"]["responses"][200]["content"]["application/json"];

    expectTypeOf<SessionResponse>().toEqualTypeOf<
      components["schemas"]["AuthSessionDto"]
    >();
    expectTypeOf<IsOptional<SessionResponse, "account">>().toEqualTypeOf<false>();
    expectTypeOf<IsOptional<SessionResponse, "expiresAt">>().toEqualTypeOf<false>();
    expectTypeOf<IsOptional<SessionResponse, "csrfToken">>().toEqualTypeOf<false>();
    expectTypeOf<SessionResponse["csrfToken"]>().toEqualTypeOf<string>();
  });
});
