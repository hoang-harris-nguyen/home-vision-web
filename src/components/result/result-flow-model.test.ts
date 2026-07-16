import { describe, expect, it } from "vitest";
import { createSyntheticResultFixture } from "./synthetic-result-fixture";
import {
  classifyChange,
  createInitialFlow3State,
  flow3Reducer,
  getCanonicalFlow3Route,
  isFlow3RouteAllowed,
  previewChange,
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

    expect(running.analysis.jobId).toBe("analysis-demo-townhouse-v1");
    expect(duplicate).toBe(running);
    expect(running.analysis.status).toBe("RUNNING");

    const stepTwo = flow3Reducer(running, { type: "ADVANCE_ANALYSIS" });
    const stepThree = flow3Reducer(stepTwo, { type: "ADVANCE_ANALYSIS" });
    const ready = flow3Reducer(stepThree, { type: "ADVANCE_ANALYSIS" });

    expect(ready.analysis.status).toBe("SUCCEEDED");
    expect(ready.stage).toBe("LIGHT_RESULT_READY");
  });

  it("does not create a version while previewing a small change", () => {
    const initial = createOverallConfirmed();
    const proposal = classifyChange("storage");
    const preview = previewChange(proposal);
    const next = flow3Reducer(initial, { type: "PREVIEW_CHANGE", preview });

    expect(next.versions).toHaveLength(1);
    expect(next.changePreview?.changed).toContain(
      "Vùng tủ tại các điểm thao tác quanh bếp",
    );
  });

  it("keeps V1 immutable while creating and restoring V2", () => {
    const initial = createOverallConfirmed();
    const v1Before = JSON.stringify(initial.versions[0]);
    const preview = previewChange(classifyChange("storage"));
    const withPreview = flow3Reducer(initial, { type: "PREVIEW_CHANGE", preview });
    const withV2 = flow3Reducer(withPreview, { type: "CREATE_VERSION" });

    expect(withV2.versions).toHaveLength(2);
    expect(withV2.currentProjectVersionId).toBe("version-demo-townhouse-v2");
    expect(JSON.stringify(withV2.versions[0])).toBe(v1Before);

    const restored = flow3Reducer(withV2, {
      type: "SELECT_VERSION",
      versionId: "version-demo-townhouse-v1",
    });
    expect(restored.currentProjectVersionId).toBe("version-demo-townhouse-v1");
    expect(restored.versions).toEqual(withV2.versions);
  });

  it("routes foundational changes to re-brief without version mutation", () => {
    const initial = createOverallConfirmed();
    const preview = previewChange(classifyChange("bedroom"));
    const withPreview = flow3Reducer(initial, { type: "PREVIEW_CHANGE", preview });
    const unchanged = flow3Reducer(withPreview, { type: "CREATE_VERSION" });

    expect(preview.scope).toBe("FOUNDATIONAL");
    expect(preview.reopenGroups).toEqual(["family", "priorities", "site"]);
    expect(unchanged).toBe(withPreview);
    expect(unchanged.versions).toHaveLength(1);
  });

  it("records one bounded private response against the reviewed version", () => {
    const initial = createOverallConfirmed();
    const preview = previewChange(classifyChange("storage"));
    const withPreview = flow3Reducer(initial, { type: "PREVIEW_CHANGE", preview });
    const withV2 = flow3Reducer(withPreview, { type: "CREATE_VERSION" });
    const reviewReady = flow3Reducer(withV2, { type: "CREATE_REVIEW_INVITATION", token: reviewToken });
    const restoredAfterInvite = flow3Reducer(reviewReady, {
      type: "SELECT_VERSION",
      versionId: "version-demo-townhouse-v1",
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
      response: "QUESTION",
      projectVersionId: "version-demo-townhouse-v2",
    });
    expect(second).toBe(first);
  });

  it("provides structured provenance and a deterministic diagram fixture", () => {
    const result = createSyntheticResultFixture("demo-townhouse");

    expect(result.recommendations[0]).toMatchObject({
      inputRefs: expect.arrayContaining([
        expect.objectContaining({ id: "priority-shared-space" }),
      ]),
      tradeOffs: expect.any(Array),
      confidenceReason: expect.any(String),
      professionalChecks: expect.any(Array),
    });
    expect(result.diagram.zones.every((zone) => zone.requirementRefs.length > 0)).toBe(
      true,
    );
    expect(JSON.stringify(createSyntheticResultFixture("demo-townhouse").diagram)).toBe(
      JSON.stringify(result.diagram),
    );
  });

  it("rejects lifecycle actions that do not belong to the current stage", () => {
    const pending = createInitialFlow3State("demo-townhouse");
    const preview = previewChange(classifyChange("storage"));

    expect(flow3Reducer(pending, { type: "ADVANCE_ANALYSIS" })).toBe(pending);
    expect(flow3Reducer(pending, { type: "RECORD_AHA", value: "YES_NEW_DECISION" })).toBe(pending);
    expect(flow3Reducer(pending, { type: "SET_OVERALL", value: "CONFIRMED" })).toBe(pending);
    expect(flow3Reducer(pending, { type: "PREVIEW_CHANGE", preview })).toBe(pending);
    expect(flow3Reducer(pending, { type: "CREATE_REVIEW_INVITATION", token: reviewToken })).toBe(pending);
  });

  it("resolves direct Flow 3 URLs from canonical lifecycle state", () => {
    const pending = createInitialFlow3State("demo-townhouse");
    const resultReady = flow3Reducer(
      flow3Reducer(
        flow3Reducer(
          flow3Reducer(pending, { type: "START_ANALYSIS" }),
          { type: "ADVANCE_ANALYSIS" },
        ),
        { type: "ADVANCE_ANALYSIS" },
      ),
      { type: "ADVANCE_ANALYSIS" },
    );

    expect(getCanonicalFlow3Route(pending)).toBe("/du-an/demo-townhouse/phan-tich");
    expect(getCanonicalFlow3Route(resultReady)).toBe("/du-an/demo-townhouse/ket-qua");
    expect(isFlow3RouteAllowed(resultReady, "/du-an/demo-townhouse/phan-tich")).toBe(true);
    const overallConfirmed = flow3Reducer(resultReady, { type: "SET_OVERALL", value: "CONFIRMED" });
    expect(getCanonicalFlow3Route(overallConfirmed)).toBe("/du-an/demo-townhouse/thay-doi");
    expect(isFlow3RouteAllowed(overallConfirmed, "/du-an/demo-townhouse/thay-doi")).toBe(true);
    expect(isFlow3RouteAllowed(overallConfirmed, "/du-an/demo-townhouse/ket-qua")).toBe(true);
    expect(isFlow3RouteAllowed(resultReady, "/du-an/demo-townhouse/phien-ban")).toBe(false);
    expect(isFlow3RouteAllowed(resultReady, "/du-an/demo-townhouse/ket-qua")).toBe(true);
  });
});
