import { describe, expect, it } from "vitest";
import { evaluateReadiness } from "./readiness-model";

describe("evaluateReadiness", () => {
  it("qualifies a townhouse project that is still preparing for design", () => {
    expect(
      evaluateReadiness({
        homeType: "townhouse",
        stage: "exploring",
        goal: "align_needs",
      }),
    ).toEqual({
      status: "qualified",
      answers: {
        homeType: "townhouse",
        stage: "exploring",
        goal: "align_needs",
      },
    });
  });

  it("stops unsupported home types with a specific reason", () => {
    expect(evaluateReadiness({ homeType: "villa" })).toEqual({
      status: "out_of_scope",
      reason: "unsupported_home_type",
    });
  });

  it("stops projects that are already designed or under construction", () => {
    expect(
      evaluateReadiness({
        homeType: "townhouse",
        stage: "designed_or_building",
      }),
    ).toEqual({
      status: "out_of_scope",
      reason: "project_too_advanced",
    });
  });

  it("stops technical drawing intent without implying product capability", () => {
    expect(
      evaluateReadiness({
        homeType: "townhouse",
        stage: "land_ready",
        goal: "technical_drawings",
      }),
    ).toEqual({
      status: "out_of_scope",
      reason: "technical_drawings",
    });
  });

  it("keeps a partial in-scope answer set incomplete", () => {
    expect(evaluateReadiness({ homeType: "townhouse" })).toEqual({
      status: "incomplete",
    });
  });
});
