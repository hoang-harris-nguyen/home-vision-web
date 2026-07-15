import type { HomeDnaAnswers } from "./home-dna-model";

export type StoredHomeDna = {
  step: number;
  answers: HomeDnaAnswers;
  showResult: boolean;
};

const allowedValues = {
  householdSize: ["one_to_two", "three_to_four", "five_plus"],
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
      !Number.isInteger(candidate.step) ||
      (candidate.step as number) < 0 ||
      (candidate.step as number) > 4 ||
      typeof candidate.showResult !== "boolean" ||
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

    return {
      step: candidate.step as number,
      answers,
      showResult: candidate.showResult,
    };
  } catch {
    return null;
  }
}
