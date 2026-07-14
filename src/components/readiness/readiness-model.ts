export type HomeType =
  | "townhouse"
  | "villa"
  | "apartment"
  | "renovation"
  | "other";

export type ProjectStage =
  | "exploring"
  | "land_ready"
  | "designed_or_building";

export type ReadinessGoal =
  | "align_needs"
  | "understand_priorities"
  | "concept_for_architect"
  | "technical_drawings";

export type ReadinessAnswers = {
  homeType?: HomeType;
  stage?: ProjectStage;
  goal?: ReadinessGoal;
};

export type ReadinessResult =
  | { status: "incomplete" }
  | { status: "qualified" }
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

  return { status: "qualified" };
}
