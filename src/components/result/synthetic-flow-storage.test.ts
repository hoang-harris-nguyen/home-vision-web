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
});
