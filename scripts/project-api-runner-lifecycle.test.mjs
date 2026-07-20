import { describe, expect, it } from "vitest";
import { assertChildrenExited } from "./project-api-runner-lifecycle.mjs";

describe("project API runner lifecycle", () => {
  it("accepts children that exit gracefully or after escalation", () => {
    expect(() => assertChildrenExited([true, false], [true, true])).not.toThrow();
  });

  it("fails when a child remains alive after escalation", () => {
    expect(() => assertChildrenExited([true, false], [true, false])).toThrow(
      "Failed to terminate all project API runner child processes.",
    );
  });
});
