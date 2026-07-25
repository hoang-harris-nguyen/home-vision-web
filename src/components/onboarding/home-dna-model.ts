import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import type { components } from "@/api/generated/schema";
type HomeDnaContract = components["schemas"]["HomeDnaDraftDto"];
type ResumeContract = components["schemas"]["HomeDnaResumePositionDto"];
type PriorityStatusContract = components["schemas"]["PriorityStatusMapDto"];
export type HomeDnaStage = ResumeContract["stage"];
export type PrioritySubstep = ResumeContract["prioritySubstep"];
export type HouseholdSize = NonNullable<HomeDnaContract["householdSize"]>;
export type SpaceNeed = NonNullable<HomeDnaContract["spaceNeeds"]>[number];
export type DecisionMaker = NonNullable<
  HomeDnaContract["decisionMakers"]
>[number];
export type Routine = NonNullable<HomeDnaContract["routines"]>[number];
export type Priority = NonNullable<HomeDnaContract["priorities"]>[number];
export type PriorityStatus = NonNullable<
  PriorityStatusContract[keyof PriorityStatusContract]
>;
export type SiteMode = NonNullable<HomeDnaContract["siteMode"]>;
export type SiteKnowledge = NonNullable<HomeDnaContract["siteDimensions"]>;
export type Floors = NonNullable<HomeDnaContract["floors"]>;
export type BudgetBand = NonNullable<HomeDnaContract["budgetBand"]>;
export type HomeDnaAnswers = HomeDnaContract;
export type HomeDnaEditSection = "family" | "lifestyle" | "priorities" | "site";
export type HomeDnaSummaryItem = {
  text: string;
  editSection: HomeDnaEditSection;
};
export type HomeDnaSummary = {
  facts: HomeDnaSummaryItem[];
  hardConstraints: HomeDnaSummaryItem[];
  flexiblePriorities: HomeDnaSummaryItem[];
  unknowns: HomeDnaSummaryItem[];
  insight: {
    title: string;
    body: string;
  };
};
type ConfirmedUnderstandingContract =
  components["schemas"]["ConfirmedUnderstandingDto"];
export type ConfirmedHomeDnaSnapshot = Readonly<
  Omit<ConfirmedUnderstandingContract, "schemaVersion" | "answers"> & {
    schemaVersion: 1;
    answers:
      | components["schemas"]["ConfirmedKnownSiteHomeDnaDto"]
      | components["schemas"]["ConfirmedUnknownSiteHomeDnaDto"];
  }
>;
export type HomeDnaFollowup = components["schemas"]["HomeDnaFollowupDto"];
export type HomeDnaValidation =
  | {
      valid: true;
    }
  | {
      valid: false;
      field: string;
      message: string;
    };
const householdLabels: Record<HouseholdSize, string> = {
  one_to_two: viRuntimeCopy["components_onboarding_homeDnaModel.copy001"],
  three_to_four: viRuntimeCopy["components_onboarding_homeDnaModel.copy002"],
  five_plus: viRuntimeCopy["components_onboarding_homeDnaModel.copy003"],
};
const routineLabels: Record<Routine, string> = {
  cook: viRuntimeCopy["components_onboarding_homeDnaModel.copy004"],
  work_study: viRuntimeCopy["components_onboarding_homeDnaModel.copy005"],
  host: viRuntimeCopy["components_onboarding_homeDnaModel.copy006"],
  care: viRuntimeCopy["components_onboarding_homeDnaModel.copy007"],
  quiet_time: viRuntimeCopy["components_onboarding_homeDnaModel.copy008"],
};
export const priorityLabels: Record<Priority, string> = {
  shared_space: viRuntimeCopy["components_onboarding_homeDnaModel.copy009"],
  storage: viRuntimeCopy["components_onboarding_homeDnaModel.copy010"],
  privacy: viRuntimeCopy["components_onboarding_homeDnaModel.copy011"],
  flexibility: viRuntimeCopy["components_onboarding_homeDnaModel.copy012"],
  daylight: viRuntimeCopy["components_onboarding_homeDnaModel.copy013"],
  easy_movement: viRuntimeCopy["components_onboarding_homeDnaModel.copy014"],
};
const spaceNeedLabels: Record<Exclude<SpaceNeed, "none">, string> = {
  young_children: viRuntimeCopy["components_onboarding_homeDnaModel.copy015"],
  older_adult: viRuntimeCopy["components_onboarding_homeDnaModel.copy016"],
  mobility: viRuntimeCopy["components_onboarding_homeDnaModel.copy017"],
};
const floorLabels: Record<Exclude<Floors, "unknown">, string> = {
  two: viRuntimeCopy["components_onboarding_homeDnaModel.copy018"],
  three: viRuntimeCopy["components_onboarding_homeDnaModel.copy019"],
  four_plus: viRuntimeCopy["components_onboarding_homeDnaModel.copy020"],
};
const budgetLabels: Record<Exclude<BudgetBand, "unknown">, string> = {
  under_two: viRuntimeCopy["components_onboarding_homeDnaModel.copy021"],
  two_to_three: viRuntimeCopy["components_onboarding_homeDnaModel.copy022"],
  over_three: viRuntimeCopy["components_onboarding_homeDnaModel.copy023"],
};
function invalid(field: string, message: string): HomeDnaValidation {
  return { valid: false, field, message };
}
export function validateHomeDnaStage(
  stage: HomeDnaStage,
  answers: HomeDnaAnswers,
  prioritySubstep: PrioritySubstep = "CLASSIFY",
): HomeDnaValidation {
  if (stage === "family" && !answers.householdSize) {
    return invalid(
      "household-size",
      viRuntimeCopy["components_onboarding_homeDnaModel.copy024"],
    );
  }
  if (stage === "lifestyle") {
    const routineCount = answers.routines?.length ?? 0;
    if (routineCount < 1 || routineCount > 5) {
      return invalid(
        "routines",
        viRuntimeCopy["components_onboarding_homeDnaModel.copy025"],
      );
    }
  }
  if (stage === "priorities") {
    const candidates = answers.priorities ?? [];
    if (candidates.length < 3 || candidates.length > 5) {
      return invalid(
        "candidate-priorities",
        viRuntimeCopy["components_onboarding_homeDnaModel.copy026"],
      );
    }
    if (prioritySubstep === "SELECT") return { valid: true };
    const topPriorities = answers.topPriorities ?? [];
    const topIsValid =
      topPriorities.length === 3 &&
      new Set(topPriorities).size === 3 &&
      topPriorities.every((priority) => candidates.includes(priority));
    if (!topIsValid) {
      return invalid(
        "top-priorities",
        viRuntimeCopy["components_onboarding_homeDnaModel.copy027"],
      );
    }
    if (candidates.some((priority) => !answers.priorityStatus?.[priority])) {
      return invalid(
        "priority-status",
        viRuntimeCopy["components_onboarding_homeDnaModel.copy028"],
      );
    }
  }
  if (stage === "site") {
    if (!answers.siteMode) {
      return invalid(
        "site-mode",
        viRuntimeCopy["components_onboarding_homeDnaModel.copy029"],
      );
    }
    if (answers.siteMode === "known") {
      if (!answers.siteDimensions) {
        return invalid(
          "site-dimensions-knowledge",
          viRuntimeCopy["components_onboarding_homeDnaModel.copy030"],
        );
      }
      if (
        answers.siteDimensions === "known" &&
        (!answers.siteWidthM ||
          answers.siteWidthM <= 0 ||
          !answers.siteDepthM ||
          answers.siteDepthM <= 0)
      ) {
        return invalid(
          "site-dimensions",
          viRuntimeCopy["components_onboarding_homeDnaModel.copy031"],
        );
      }
    }
    if (answers.siteMode === "unknown" && !answers.broadArea?.trim()) {
      return invalid(
        "broad-area",
        viRuntimeCopy["components_onboarding_homeDnaModel.copy032"],
      );
    }
    if (!answers.floors || !answers.budgetBand) {
      return invalid(
        "site-scope",
        viRuntimeCopy["components_onboarding_homeDnaModel.copy033"],
      );
    }
  }
  return { valid: true };
}
export function buildHomeDnaSummary(answers: HomeDnaAnswers): HomeDnaSummary {
  const facts: HomeDnaSummaryItem[] = [];
  const hardConstraints: HomeDnaSummaryItem[] = [];
  const flexiblePriorities: HomeDnaSummaryItem[] = [];
  const unknowns: HomeDnaSummaryItem[] = [];
  const item = (text: string, editSection: HomeDnaEditSection) => ({
    text,
    editSection,
  });
  if (answers.householdSize)
    facts.push(item(householdLabels[answers.householdSize], "family"));
  if (answers.routines?.length) {
    facts.push(
      item(
        viRuntimeCopy["components_onboarding_homeDnaModel.copy034"] +
          answers.routines.map((routine) => routineLabels[routine]).join(", "),
        "lifestyle",
      ),
    );
  }
  if (answers.decisionMakers?.some((person) => person !== "self")) {
    facts.push(
      item(
        viRuntimeCopy["components_onboarding_homeDnaModel.copy035"],
        "family",
      ),
    );
  }
  (answers.spaceNeeds ?? [])
    .filter((need): need is Exclude<SpaceNeed, "none"> => need !== "none")
    .forEach((need) =>
      hardConstraints.push(item(spaceNeedLabels[need], "family")),
    );
  (answers.priorities ?? []).forEach((priority) => {
    const status = answers.priorityStatus?.[priority];
    if (status === "MUST_KEEP")
      hardConstraints.push(item(priorityLabels[priority], "priorities"));
    if (status === "FLEXIBLE")
      flexiblePriorities.push(item(priorityLabels[priority], "priorities"));
    if (status === "UNKNOWN") {
      unknowns.push(
        item(
          priorityLabels[priority] +
            viRuntimeCopy["components_onboarding_homeDnaModel.copy036"],
          "priorities",
        ),
      );
    }
  });
  if (answers.siteMode === "known") {
    hardConstraints.push(
      item(viRuntimeCopy["components_onboarding_homeDnaModel.copy037"], "site"),
    );
    if (answers.siteDimensions === "known") {
      facts.push(
        item(
          viRuntimeCopy["components_onboarding_homeDnaModel.copy038"] +
            answers.siteWidthM +
            viRuntimeCopy["components_onboarding_homeDnaModel.copy039"] +
            answers.siteDepthM +
            " m",
          "site",
        ),
      );
    } else if (answers.siteDimensions === "unknown") {
      unknowns.push(
        item(
          viRuntimeCopy["components_onboarding_homeDnaModel.copy040"],
          "site",
        ),
      );
    }
  } else if (answers.siteMode === "unknown") {
    hardConstraints.push(
      item(viRuntimeCopy["components_onboarding_homeDnaModel.copy041"], "site"),
    );
    if (answers.broadArea)
      facts.push(
        item(
          viRuntimeCopy["components_onboarding_homeDnaModel.copy042"] +
            answers.broadArea,
          "site",
        ),
      );
  }
  if (answers.floors === "unknown") {
    unknowns.push(
      item(viRuntimeCopy["components_onboarding_homeDnaModel.copy043"], "site"),
    );
  } else if (answers.floors) {
    hardConstraints.push(item(floorLabels[answers.floors], "site"));
  }
  if (answers.budgetBand === "unknown") {
    unknowns.push(
      item(viRuntimeCopy["components_onboarding_homeDnaModel.copy044"], "site"),
    );
  } else if (answers.budgetBand) {
    hardConstraints.push(
      item(
        viRuntimeCopy["components_onboarding_homeDnaModel.copy045"] +
          budgetLabels[answers.budgetBand],
        "site",
      ),
    );
  }
  const topPriorities = answers.topPriorities ?? [];
  const hasSharedSpace = topPriorities.includes("shared_space");
  const hasPrivacy = topPriorities.includes("privacy");
  const insight =
    hasSharedSpace && hasPrivacy
      ? {
          title: viRuntimeCopy["components_onboarding_homeDnaModel.copy046"],
          body: viRuntimeCopy["components_onboarding_homeDnaModel.copy047"],
        }
      : {
          title: viRuntimeCopy["components_onboarding_homeDnaModel.copy048"],
          body: unknowns.length
            ? viRuntimeCopy["components_onboarding_homeDnaModel.copy049"] +
              unknowns[0].text.toLocaleLowerCase("vi") +
              viRuntimeCopy["components_onboarding_homeDnaModel.copy050"]
            : viRuntimeCopy["components_onboarding_homeDnaModel.copy051"],
        };
  return { facts, hardConstraints, flexiblePriorities, unknowns, insight };
}
function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach((nested) => deepFreeze(nested));
    Object.freeze(value);
  }
  return value;
}
export function createConfirmedHomeDnaSnapshot(
  answers: HomeDnaAnswers,
): ConfirmedHomeDnaSnapshot {
  if (
    !answers.householdSize ||
    !answers.floors ||
    !answers.budgetBand ||
    !answers.siteMode
  ) {
    throw new Error("Home DNA must be complete before confirmation.");
  }
  const common = {
    householdSize: answers.householdSize,
    spaceNeeds: answers.spaceNeeds ?? [],
    decisionMakers: answers.decisionMakers ?? [],
    routines: answers.routines ?? [],
    priorities: answers.priorities ?? [],
    topPriorities: answers.topPriorities ?? [],
    priorityStatus: answers.priorityStatus ?? {},
    floors: answers.floors,
    budgetBand: answers.budgetBand,
  };
  const confirmedAnswers: ConfirmedHomeDnaSnapshot["answers"] =
    answers.siteMode === "known"
      ? {
          ...common,
          siteMode: "known",
          siteDimensions: answers.siteDimensions ?? "unknown",
          siteWidthM: answers.siteWidthM ?? null,
          siteDepthM: answers.siteDepthM ?? null,
        }
      : {
          ...common,
          siteMode: "unknown",
          broadArea: answers.broadArea?.trim() ?? "",
        };
  return deepFreeze({
    snapshotId: "00000000-0000-4000-8000-000000000001",
    schemaVersion: 1,
    answers: structuredClone(confirmedAnswers),
    projectStage: "UNDERSTANDING_REVIEW",
    optimisticVersion: 0,
    confirmedAt: "2026-01-01T00:00:00.000Z",
  });
}
export function buildConditionalFollowups(
  answers: HomeDnaAnswers,
): HomeDnaFollowup[] {
  const questions: HomeDnaFollowup[] = [];
  if (answers.siteMode === "known" && answers.siteDimensions === "unknown") {
    questions.push({
      id: "SITE_DIMENSIONS",
      title: viRuntimeCopy["components_onboarding_homeDnaModel.copy052"],
      reason: viRuntimeCopy["components_onboarding_homeDnaModel.copy053"],
    });
  }
  if (answers.floors === "unknown") {
    questions.push({
      id: "FLOORS",
      title: viRuntimeCopy["components_onboarding_homeDnaModel.copy054"],
      reason: viRuntimeCopy["components_onboarding_homeDnaModel.copy055"],
    });
  }
  if (answers.budgetBand === "unknown") {
    questions.push({
      id: "BUDGET",
      title: viRuntimeCopy["components_onboarding_homeDnaModel.copy056"],
      reason: viRuntimeCopy["components_onboarding_homeDnaModel.copy057"],
    });
  }
  return questions.slice(0, 3);
}
