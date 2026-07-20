import type { components } from "@/api/generated/schema";

export type ReadinessContract = components["schemas"]["ReadinessAnswersDto"];

export type HomeType = ReadinessContract["homeType"];
export type ProjectStage = ReadinessContract["stage"];
export type ReadinessGoal = ReadinessContract["goal"];

export type ReadinessAnswers = Partial<ReadinessContract>;

export type ReadinessResult =
  | { status: "incomplete" }
  | { status: "qualified"; answers: ReadinessContract }
  | {
      status: "out_of_scope";
      reason:
        | "unsupported_home_type"
        | "project_too_advanced"
        | "technical_drawings";
    };

export function evaluateReadiness(
  answers: ReadinessAnswers,
): ReadinessResult {
  if (answers.homeType && answers.homeType !== "townhouse") {
    return { status: "out_of_scope", reason: "unsupported_home_type" };
  }

  if (!answers.homeType) {
    return { status: "incomplete" };
  }

  if (answers.stage === "designed_or_building") {
    return { status: "out_of_scope", reason: "project_too_advanced" };
  }

  if (!answers.stage) {
    return { status: "incomplete" };
  }

  if (answers.goal === "technical_drawings") {
    return { status: "out_of_scope", reason: "technical_drawings" };
  }

  if (!answers.goal) {
    return { status: "incomplete" };
  }

  return {
    status: "qualified",
    answers: {
      homeType: answers.homeType,
      stage: answers.stage,
      goal: answers.goal,
    },
  };
}
