import { describe, expect, it } from "vitest";
import { createSyntheticResultFixture } from "./synthetic-result-fixture";
import {
  classifyChange,
  createInitialFlow3State,
  flow3Reducer,
  previewChange,
} from "./result-flow-model";

describe("Flow 3 deterministic model", () => {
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
    const initial = createInitialFlow3State("demo-townhouse");
    const proposal = classifyChange("storage");
    const preview = previewChange(proposal);
    const next = flow3Reducer(initial, { type: "PREVIEW_CHANGE", preview });

    expect(next.versions).toHaveLength(1);
    expect(next.changePreview?.changed).toContain(
      "Vùng tủ tại các điểm thao tác quanh bếp",
    );
  });

  it("keeps V1 immutable while creating and restoring V2", () => {
    const initial = createInitialFlow3State("demo-townhouse");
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
    const initial = createInitialFlow3State("demo-townhouse");
    const preview = previewChange(classifyChange("bedroom"));
    const withPreview = flow3Reducer(initial, { type: "PREVIEW_CHANGE", preview });
    const unchanged = flow3Reducer(withPreview, { type: "CREATE_VERSION" });

    expect(preview.scope).toBe("FOUNDATIONAL");
    expect(preview.reopenGroups).toEqual(["family", "priorities", "site"]);
    expect(unchanged).toBe(withPreview);
    expect(unchanged.versions).toHaveLength(1);
  });

  it("records one bounded private response against the reviewed version", () => {
    const initial = createInitialFlow3State("demo-townhouse");
    const first = flow3Reducer(initial, {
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
      projectVersionId: "version-demo-townhouse-v1",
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
});
