import { describe, expect, it } from "vitest";
import { createInitialFlow3State } from "./result-flow-model";
import { parseStoredFlow3State, serializeFlow3State } from "./synthetic-flow-storage";

describe("Flow 3 session adapter", () => {
  it("round-trips the versioned deterministic state", () => {
    const state = createInitialFlow3State("demo-townhouse");

    expect(parseStoredFlow3State(serializeFlow3State(state), "demo-townhouse")).toEqual(
      state,
    );
  });

  it("rejects malformed, stale, or cross-project state", () => {
    expect(parseStoredFlow3State("not-json", "demo-townhouse")).toBeNull();
    expect(
      parseStoredFlow3State(
        JSON.stringify({ schemaVersion: 999, state: {} }),
        "demo-townhouse",
      ),
    ).toBeNull();
    expect(
      parseStoredFlow3State(
        serializeFlow3State(createInitialFlow3State("another-project")),
        "demo-townhouse",
      ),
    ).toBeNull();
  });

  it("rejects lifecycle, enum, and current-version inconsistencies", () => {
    const state = createInitialFlow3State("demo-townhouse");
    const encode = (next: unknown) => JSON.stringify({ schemaVersion: 1, state: next });

    expect(parseStoredFlow3State(encode({ ...state, stage: "NOT_A_STAGE" }), "demo-townhouse")).toBeNull();
    expect(parseStoredFlow3State(encode({ ...state, analysis: { ...state.analysis, status: "RUNNING" } }), "demo-townhouse")).toBeNull();
    expect(parseStoredFlow3State(encode({ ...state, currentProjectVersionId: "missing" }), "demo-townhouse")).toBeNull();
    expect(parseStoredFlow3State(encode({ ...state, aha: "MAYBE" }), "demo-townhouse")).toBeNull();
  });

  it("rejects malformed recommendation and diagram contracts", () => {
    const state = createInitialFlow3State("demo-townhouse");
    const encode = (next: unknown) => JSON.stringify({ schemaVersion: 1, state: next });
    const malformedRecommendation = {
      ...state,
      result: { ...state.result, recommendations: [{ id: "broken" }] },
    };
    const malformedDiagram = {
      ...state,
      result: {
        ...state.result,
        diagram: {
          ...state.result.diagram,
          relationships: [{ fromZoneId: "missing", toZoneId: "zone-shared", kind: "CONNECTED" }],
        },
      },
    };

    expect(parseStoredFlow3State(encode(malformedRecommendation), "demo-townhouse")).toBeNull();
    expect(parseStoredFlow3State(encode(malformedDiagram), "demo-townhouse")).toBeNull();
  });
});
