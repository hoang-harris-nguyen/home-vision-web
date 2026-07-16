import {
  buildConditionalFollowups,
  validateHomeDnaStage,
  type HomeDnaAnswers,
} from "./home-dna-model";
import type { components } from "@/api/generated/schema";

type ResumeContract = components["schemas"]["HomeDnaResumePositionDto"];

export type StoredHomeDna = Omit<ResumeContract, "stage"> & {
  schemaVersion: 2;
  step: number;
  answers: HomeDnaAnswers;
};

const allowedValues = {
  householdSize: ["one_to_two", "three_to_four", "five_plus"] satisfies NonNullable<HomeDnaAnswers["householdSize"]>[],
  spaceNeeds: ["young_children", "older_adult", "mobility", "none"] satisfies NonNullable<HomeDnaAnswers["spaceNeeds"]>,
  decisionMakers: ["partner", "parents", "sponsor", "self"] satisfies NonNullable<HomeDnaAnswers["decisionMakers"]>,
  routines: ["cook", "work_study", "host", "care", "quiet_time"] satisfies NonNullable<HomeDnaAnswers["routines"]>,
  priorities: [
    "shared_space",
    "storage",
    "privacy",
    "flexibility",
    "daylight",
    "easy_movement",
  ] satisfies NonNullable<HomeDnaAnswers["priorities"]>,
  siteMode: ["known", "unknown"] satisfies NonNullable<HomeDnaAnswers["siteMode"]>[],
  siteDimensions: ["known", "unknown"] satisfies NonNullable<HomeDnaAnswers["siteDimensions"]>[],
  floors: ["two", "three", "four_plus", "unknown"] satisfies NonNullable<HomeDnaAnswers["floors"]>[],
  budgetBand: ["under_two", "two_to_three", "over_three", "unknown"] satisfies NonNullable<HomeDnaAnswers["budgetBand"]>[],
  priorityStatus: ["MUST_KEEP", "FLEXIBLE", "UNKNOWN"] satisfies NonNullable<components["schemas"]["PriorityStatusMapDto"]["shared_space"]>[],
} as const;

function hasAllowedValue<T extends readonly string[]>(
  value: unknown,
  allowed: T,
): value is T[number] {
  return typeof value === "string" && allowed.includes(value as T[number]);
}

function hasAllowedValues<T extends readonly string[]>(
  value: unknown,
  allowed: T,
): value is T[number][] {
  return (
    Array.isArray(value) &&
    value.every((item) => hasAllowedValue(item, allowed))
  );
}

function isUnique(values: readonly string[] | undefined) {
  return !values || new Set(values).size === values.length;
}

export function parseStoredHomeDna(raw: string | null): StoredHomeDna | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const candidate = parsed as Record<string, unknown>;
    if (
      candidate.schemaVersion !== 2 ||
      !Number.isInteger(candidate.step) ||
      (candidate.step as number) < 0 ||
      (candidate.step as number) > 4 ||
      !hasAllowedValue(candidate.prioritySubstep, ["SELECT", "CLASSIFY"] as const) ||
      !hasAllowedValue(candidate.siteSubstep, ["MODE", "DETAILS"] as const) ||
      !hasAllowedValue(candidate.view, ["STAGE", "FOLLOWUP", "CONFIRMED", "HANDOFF"] as const) ||
      !Number.isInteger(candidate.followupIndex) ||
      (candidate.followupIndex as number) < 0 ||
      (candidate.followupIndex as number) > 2 ||
      !candidate.answers ||
      typeof candidate.answers !== "object"
    ) {
      return null;
    }

    const source = candidate.answers as Record<string, unknown>;
    const answers: HomeDnaAnswers = {};

    if (source.householdSize !== undefined) {
      if (!hasAllowedValue(source.householdSize, allowedValues.householdSize)) return null;
      answers.householdSize = source.householdSize;
    }
    if (source.spaceNeeds !== undefined) {
      if (!hasAllowedValues(source.spaceNeeds, allowedValues.spaceNeeds)) return null;
      answers.spaceNeeds = source.spaceNeeds;
    }
    if (source.decisionMakers !== undefined) {
      if (!hasAllowedValues(source.decisionMakers, allowedValues.decisionMakers)) return null;
      answers.decisionMakers = source.decisionMakers;
    }
    if (source.routines !== undefined) {
      if (!hasAllowedValues(source.routines, allowedValues.routines)) return null;
      answers.routines = source.routines;
    }
    if (source.priorities !== undefined) {
      if (!hasAllowedValues(source.priorities, allowedValues.priorities)) return null;
      answers.priorities = source.priorities;
    }
    if (source.topPriorities !== undefined) {
      if (!hasAllowedValues(source.topPriorities, allowedValues.priorities)) return null;
      answers.topPriorities = source.topPriorities;
    }
    if (source.priorityStatus !== undefined) {
      if (!source.priorityStatus || typeof source.priorityStatus !== "object") return null;
      const status: HomeDnaAnswers["priorityStatus"] = {};
      for (const [priority, value] of Object.entries(source.priorityStatus)) {
        if (
          !hasAllowedValue(priority, allowedValues.priorities) ||
          !hasAllowedValue(value, allowedValues.priorityStatus)
        ) return null;
        status[priority] = value;
      }
      answers.priorityStatus = status;
    }
    if (source.siteMode !== undefined) {
      if (!hasAllowedValue(source.siteMode, allowedValues.siteMode)) return null;
      answers.siteMode = source.siteMode;
    }
    if (source.siteDimensions !== undefined) {
      if (!hasAllowedValue(source.siteDimensions, allowedValues.siteDimensions)) return null;
      answers.siteDimensions = source.siteDimensions;
    }
    if (source.floors !== undefined) {
      if (!hasAllowedValue(source.floors, allowedValues.floors)) return null;
      answers.floors = source.floors;
    }
    if (source.budgetBand !== undefined) {
      if (!hasAllowedValue(source.budgetBand, allowedValues.budgetBand)) return null;
      answers.budgetBand = source.budgetBand;
    }
    for (const field of ["siteWidthM", "siteDepthM"] as const) {
      if (source[field] !== undefined) {
        if (typeof source[field] !== "number" || !Number.isFinite(source[field]) || source[field] <= 0) return null;
        answers[field] = source[field];
      }
    }
    if (source.broadArea !== undefined) {
      if (typeof source.broadArea !== "string" || source.broadArea.length > 120) return null;
      answers.broadArea = source.broadArea;
    }

    const arrays = [
      answers.spaceNeeds,
      answers.decisionMakers,
      answers.routines,
      answers.priorities,
      answers.topPriorities,
    ];
    if (arrays.some((values) => !isUnique(values))) return null;
    if (
      answers.spaceNeeds?.includes("none") &&
      answers.spaceNeeds.length > 1
    ) return null;

    const candidates = answers.priorities ?? [];
    const topPriorities = answers.topPriorities ?? [];
    if (topPriorities.some((priority) => !candidates.includes(priority))) return null;
    if (
      answers.priorityStatus &&
      Object.keys(answers.priorityStatus).some(
        (priority) => !candidates.includes(priority as typeof candidates[number]),
      )
    ) return null;

    const step = candidate.step as number;
    if (step >= 1 && !validateHomeDnaStage("family", answers).valid) return null;
    if (step >= 2 && !validateHomeDnaStage("lifestyle", answers).valid) return null;
    if (
      step >= 3 &&
      !validateHomeDnaStage("priorities", answers, "CLASSIFY").valid
    ) return null;
    if (step >= 4 && !validateHomeDnaStage("site", answers).valid) return null;

    if (candidate.view !== "STAGE") {
      if (
        step !== 4 ||
        !validateHomeDnaStage("family", answers).valid ||
        !validateHomeDnaStage("lifestyle", answers).valid ||
        !validateHomeDnaStage("priorities", answers, "CLASSIFY").valid ||
        !validateHomeDnaStage("site", answers).valid
      ) return null;
    }
    if (candidate.view === "FOLLOWUP") {
      const followups = buildConditionalFollowups(answers);
      if ((candidate.followupIndex as number) >= followups.length) return null;
    }

    return {
      schemaVersion: 2,
      step,
      prioritySubstep: candidate.prioritySubstep,
      siteSubstep: candidate.siteSubstep,
      view: candidate.view,
      followupIndex: candidate.followupIndex as number,
      answers,
    };
  } catch {
    return null;
  }
}
