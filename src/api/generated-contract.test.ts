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
