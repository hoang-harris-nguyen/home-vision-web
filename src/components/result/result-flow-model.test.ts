import { describe, expect, it } from "vitest";
import { mockUuid } from "@/api/mock-contract";
import { createSyntheticResultFixture } from "./synthetic-result-fixture";
import {
  classifyChange,
  createInitialFlow3State,
  flow3Reducer,
  getCanonicalFlow3Route,
  isFlow3RouteAllowed,
  type RevokeReviewInvitationRequest,
} from "./result-flow-model";

function createOverallConfirmed(projectId = "demo-townhouse") {
  let state = createInitialFlow3State(projectId);
  state = flow3Reducer(state, { type: "START_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  return flow3Reducer(state, { type: "SET_OVERALL", value: "CONFIRMED" });
}

describe("Flow 3 deterministic model", () => {
  const reviewToken = "rv_0123456789abcdefghijklmn";
  it("starts one stable analysis job and advances through named states", () => {
    const initial = createInitialFlow3State("demo-townhouse");
    const running = flow3Reducer(initial, { type: "START_ANALYSIS" });
    const duplicate = flow3Reducer(running, { type: "START_ANALYSIS" });

    expect(running.analysis.jobId).toBe(mockUuid("demo-townhouse:analysis:1"));
    expect(duplicate).toBe(running);
    expect(running.analysis.status).toBe("RUNNING");
    expect(initial.changePreview).toBeNull();
    expect(initial.pausedResumeTarget).toBeNull();

    const stepTwo = flow3Reducer(running, { type: "ADVANCE_ANALYSIS" });
    const stepThree = flow3Reducer(stepTwo, { type: "ADVANCE_ANALYSIS" });
    const ready = flow3Reducer(stepThree, { type: "ADVANCE_ANALYSIS" });

    expect(ready.analysis.status).toBe("SUCCEEDED");
    expect(ready.stage).toBe("LIGHT_RESULT_READY");
  });

  it("does not create a version while previewing a small change", () => {
    const initial = createOverallConfirmed();
    const proposal = classifyChange("storage");
    const preview = proposal;
    const next = flow3Reducer(initial, { type: "PREVIEW_CHANGE", preview });

    expect(next.versions).toHaveLength(1);
    expect(next.changePreview?.changed).toContain(
      "Vùng tủ tại các điểm thao tác quanh bếp",
    );
  });

  it("keeps V1 immutable while creating and restoring V2", () => {
    const initial = createOverallConfirmed();
    const preview = classifyChange("storage");
    const withPreview = flow3Reducer(initial, {
      type: "PREVIEW_CHANGE",
      preview,
    });
    const withV2 = flow3Reducer(withPreview, { type: "CREATE_VERSION" });

    expect(withV2.versions).toHaveLength(2);
    expect(withV2.currentProjectVersionId).toBe(
      mockUuid("demo-townhouse:version:2"),
    );
    expect(withV2.versions[0].result).toEqual(initial.versions[0].result);
    expect(withV2.versions[0].changed).toEqual(initial.versions[0].changed);

    const restored = flow3Reducer(withV2, {
      type: "SELECT_VERSION",
      versionId: mockUuid("demo-townhouse:version:1"),
    });
    expect(restored.currentProjectVersionId).toBe(
      mockUuid("demo-townhouse:version:1"),
    );
    expect(restored.versions.map((version) => version.isCurrent)).toEqual([
      true,
      false,
    ]);
    expect(restored.versions.map((version) => version.result)).toEqual(
      withV2.versions.map((version) => version.result),
    );
  });

  it("routes foundational changes to re-brief without version mutation", () => {
    const initial = createOverallConfirmed();
    const preview = classifyChange("bedroom");
    const withPreview = flow3Reducer(initial, {
      type: "PREVIEW_CHANGE",
      preview,
    });
    const unchanged = flow3Reducer(withPreview, { type: "CREATE_VERSION" });

    expect(preview.scope).toBe("FOUNDATIONAL");
    expect(preview.rebriefGroups).toEqual(["family", "priorities", "site"]);
    expect(unchanged).toBe(withPreview);
    expect(unchanged.versions).toHaveLength(1);
  });

  it("clears a proposal hydrated from the canonical project state", () => {
    const state = {
      ...createInitialFlow3State("demo-townhouse"),
      stage: "OVERALL_CONFIRMED" as const,
      changePreview: classifyChange("bedroom"),
    };

    const cleared = flow3Reducer(state, { type: "CLEAR_CHANGE" });

    expect(cleared.changePreview).toBeNull();
    expect(cleared.stage).toBe("OVERALL_CONFIRMED");
  });

  it("records one bounded private response against the reviewed version", () => {
    const initial = createOverallConfirmed();
    const preview = classifyChange("storage");
    const withPreview = flow3Reducer(initial, {
      type: "PREVIEW_CHANGE",
      preview,
    });
    const withV2 = flow3Reducer(withPreview, { type: "CREATE_VERSION" });
    const reviewReady = flow3Reducer(withV2, {
      type: "CREATE_REVIEW_INVITATION",
      token: reviewToken,
    });
    expect(reviewReady.reviewInvitation?.optimisticVersion).toBe(1);
    const restoredAfterInvite = flow3Reducer(reviewReady, {
      type: "SELECT_VERSION",
      versionId: mockUuid("demo-townhouse:version:1"),
    });
    const first = flow3Reducer(restoredAfterInvite, {
      type: "SUBMIT_REVIEW",
      response: "QUESTION",
      note: "Cần kiểm tra lại phần mặt bàn.",
    });
    const second = flow3Reducer(first, {
      type: "SUBMIT_REVIEW",
      response: "AGREE",
      note: "Đổi ý",
    });

    expect(first.reviewResponse).toMatchObject({
      decision: "QUESTION",
      projectVersionId: mockUuid("demo-townhouse:version:2"),
    });
    expect(second).toBe(first);
  });

  it("provides structured provenance and a deterministic diagram fixture", () => {
    const result = createSyntheticResultFixture("demo-townhouse");

    expect(result.recommendations[0]).toMatchObject({
      inputRefs: expect.arrayContaining([
        expect.objectContaining({ id: mockUuid("priority-shared-space") }),
      ]),
      tradeOffs: expect.any(Array),
      confidenceReason: expect.any(String),
      professionalChecks: expect.any(Array),
    });
    expect(
      result.diagram.zones.every((zone) => zone.requirementRefs.length > 0),
    ).toBe(true);
    expect(
      JSON.stringify(createSyntheticResultFixture("demo-townhouse").diagram),
    ).toBe(JSON.stringify(result.diagram));
  });

  it("rejects lifecycle actions that do not belong to the current stage", () => {
    const pending = createInitialFlow3State("demo-townhouse");
    const preview = classifyChange("storage");

    expect(flow3Reducer(pending, { type: "ADVANCE_ANALYSIS" })).toBe(pending);
    expect(
      flow3Reducer(pending, { type: "RECORD_AHA", value: "YES_NEW_DECISION" }),
    ).toBe(pending);
    expect(
      flow3Reducer(pending, { type: "SET_OVERALL", value: "CONFIRMED" }),
    ).toBe(pending);
    expect(flow3Reducer(pending, { type: "PREVIEW_CHANGE", preview })).toBe(
      pending,
    );
    expect(
      flow3Reducer(pending, {
        type: "CREATE_REVIEW_INVITATION",
        token: reviewToken,
      }),
    ).toBe(pending);
  });

  it("resolves direct Flow 3 URLs from canonical lifecycle state", () => {
    const pending = createInitialFlow3State("demo-townhouse");
    const resultReady = flow3Reducer(
      flow3Reducer(
        flow3Reducer(flow3Reducer(pending, { type: "START_ANALYSIS" }), {
          type: "ADVANCE_ANALYSIS",
        }),
        { type: "ADVANCE_ANALYSIS" },
      ),
      { type: "ADVANCE_ANALYSIS" },
    );

    expect(getCanonicalFlow3Route(pending)).toBe(
      "/projects/demo-townhouse/analysis",
    );
    expect(getCanonicalFlow3Route(resultReady)).toBe(
      "/projects/demo-townhouse/results",
    );
    expect(
      isFlow3RouteAllowed(resultReady, "/projects/demo-townhouse/analysis"),
    ).toBe(true);
    const overallConfirmed = flow3Reducer(resultReady, {
      type: "SET_OVERALL",
      value: "CONFIRMED",
    });
    expect(getCanonicalFlow3Route(overallConfirmed)).toBe(
      "/projects/demo-townhouse/changes",
    );
    expect(overallConfirmed.pausedResumeTarget).toBeNull();
    expect(
      isFlow3RouteAllowed(overallConfirmed, "/projects/demo-townhouse/changes"),
    ).toBe(true);
    expect(
      isFlow3RouteAllowed(overallConfirmed, "/projects/demo-townhouse/results"),
    ).toBe(true);
    expect(
      isFlow3RouteAllowed(resultReady, "/projects/demo-townhouse/versions"),
    ).toBe(true);
    expect(
      isFlow3RouteAllowed(resultReady, "/projects/demo-townhouse/results"),
    ).toBe(true);

    const paused = flow3Reducer(resultReady, {
      type: "SET_OVERALL",
      value: "PAUSED",
    });
    expect(paused.stage).toBe("PAUSED");
    expect(paused.pausedResumeTarget).toBe("LIGHT_RESULT_READY");
    expect(getCanonicalFlow3Route(paused)).toBe(
      "/projects/demo-townhouse/results",
    );
    expect(
      isFlow3RouteAllowed(paused, "/projects/demo-townhouse/results"),
    ).toBe(true);
    expect(
      isFlow3RouteAllowed(paused, "/projects/demo-townhouse/analysis"),
    ).toBe(false);
    expect(
      flow3Reducer(paused, { type: "SET_OVERALL", value: "CONFIRMED" }),
    ).toBe(paused);
  });

  it("uses the generated revoke request body contract", () => {
    const request = {
      expectedVersion: 3,
    } satisfies RevokeReviewInvitationRequest;

    expect(request.expectedVersion).toBe(3);
  });
});
