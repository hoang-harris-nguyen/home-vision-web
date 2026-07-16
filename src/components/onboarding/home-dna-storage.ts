import type { HomeDnaAnswers } from "./home-dna-model";

export type StoredHomeDna = {
  schemaVersion: 2;
  step: number;
  prioritySubstep: "SELECT" | "CLASSIFY";
  siteSubstep: "MODE" | "DETAILS";
  view: "STAGE" | "FOLLOWUP" | "HANDOFF";
  followupIndex: number;
  answers: HomeDnaAnswers;
};

const allowedValues = {
  householdSize: ["one_to_two", "three_to_four", "five_plus"],
  spaceNeeds: ["young_children", "older_adult", "mobility", "none"],
  decisionMakers: ["partner", "parents", "sponsor", "self"],
  routines: ["cook", "work_study", "host", "care", "quiet_time"],
  priorities: [
    "shared_space",
    "storage",
    "privacy",
    "flexibility",
    "daylight",
    "easy_movement",
  ],
  siteMode: ["known", "unknown"],
  siteDimensions: ["known", "unknown"],
  floors: ["two", "three", "four_plus", "unknown"],
  budgetBand: ["under_two", "two_to_three", "over_three", "unknown"],
  priorityStatus: ["MUST_KEEP", "FLEXIBLE", "UNKNOWN"],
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
      !hasAllowedValue(candidate.view, ["STAGE", "FOLLOWUP", "HANDOFF"] as const) ||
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

    return {
      schemaVersion: 2,
      step: candidate.step as number,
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
