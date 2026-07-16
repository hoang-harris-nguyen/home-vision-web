import { describe, expect, it } from "vitest";
import { parseStoredHomeDna } from "./home-dna-storage";

describe("parseStoredHomeDna", () => {
  it("restores a valid local prototype state", () => {
    expect(
      parseStoredHomeDna(
        JSON.stringify({
          schemaVersion: 2,
          step: 2,
          prioritySubstep: "CLASSIFY",
          siteSubstep: "MODE",
          view: "STAGE",
          followupIndex: 0,
          answers: {
            householdSize: "three_to_four",
            routines: ["cook"],
            spaceNeeds: ["older_adult"],
            priorities: ["shared_space", "privacy", "daylight"],
            topPriorities: ["privacy", "daylight", "shared_space"],
            priorityStatus: {
              shared_space: "MUST_KEEP",
              privacy: "FLEXIBLE",
              daylight: "UNKNOWN",
            },
          },
        }),
      ),
    ).toEqual({
      schemaVersion: 2,
      step: 2,
      prioritySubstep: "CLASSIFY",
      siteSubstep: "MODE",
      view: "STAGE",
      followupIndex: 0,
      answers: {
        householdSize: "three_to_four",
        routines: ["cook"],
        spaceNeeds: ["older_adult"],
        priorities: ["shared_space", "privacy", "daylight"],
        topPriorities: ["privacy", "daylight", "shared_space"],
        priorityStatus: {
          shared_space: "MUST_KEEP",
          privacy: "FLEXIBLE",
          daylight: "UNKNOWN",
        },
      },
    });
  });

  it("rejects malformed or tampered session values", () => {
    expect(parseStoredHomeDna("not-json")).toBeNull();
    expect(
      parseStoredHomeDna(
        JSON.stringify({
          schemaVersion: 2,
          step: 99,
          prioritySubstep: "SELECT",
          siteSubstep: "MODE",
          view: "STAGE",
          followupIndex: 0,
          answers: { householdSize: "unexpected", routines: ["inject"] },
        }),
      ),
    ).toBeNull();
    expect(
      parseStoredHomeDna(
        JSON.stringify({
          schemaVersion: 2,
          step: 2,
          prioritySubstep: "CLASSIFY",
          siteSubstep: "MODE",
          view: "STAGE",
          followupIndex: 0,
          answers: {
            priorities: ["shared_space"],
            topPriorities: ["shared_space", "tampered"],
          },
        }),
      ),
    ).toBeNull();
  });

  it.each([
    { priorities: ["shared_space", "shared_space", "daylight"] },
    {
      priorities: ["shared_space", "privacy", "daylight"],
      topPriorities: ["shared_space", "privacy", "storage"],
      priorityStatus: {
        shared_space: "MUST_KEEP",
        privacy: "FLEXIBLE",
        daylight: "UNKNOWN",
      },
    },
    {
      priorities: ["shared_space", "privacy", "daylight"],
      topPriorities: ["shared_space", "privacy", "daylight"],
      priorityStatus: { shared_space: "MUST_KEEP", privacy: "FLEXIBLE" },
    },
  ])("rejects cross-field priority invariant violations", (answers) => {
    expect(
      parseStoredHomeDna(
        JSON.stringify({
          schemaVersion: 2,
          step: 3,
          prioritySubstep: "CLASSIFY",
          siteSubstep: "MODE",
          view: "STAGE",
          followupIndex: 0,
          answers: {
            householdSize: "three_to_four",
            routines: ["cook"],
            ...answers,
          },
        }),
      ),
    ).toBeNull();
  });

  it("rejects a handoff state without a fully valid confirmed answer set", () => {
    expect(
      parseStoredHomeDna(
        JSON.stringify({
          schemaVersion: 2,
          step: 4,
          prioritySubstep: "CLASSIFY",
          siteSubstep: "DETAILS",
          view: "HANDOFF",
          followupIndex: 0,
          answers: {},
        }),
      ),
    ).toBeNull();
  });

  it("restores a handoff only when every completed-stage invariant holds", () => {
    const stored = {
      schemaVersion: 2,
      step: 4,
      prioritySubstep: "CLASSIFY",
      siteSubstep: "DETAILS",
      view: "HANDOFF",
      followupIndex: 0,
      answers: {
        householdSize: "three_to_four",
        routines: ["cook"],
        priorities: ["shared_space", "privacy", "daylight"],
        topPriorities: ["shared_space", "privacy", "daylight"],
        priorityStatus: {
          shared_space: "MUST_KEEP",
          privacy: "FLEXIBLE",
          daylight: "UNKNOWN",
        },
        siteMode: "known",
        siteDimensions: "unknown",
        floors: "unknown",
        budgetBand: "unknown",
      },
    };

    expect(parseStoredHomeDna(JSON.stringify(stored))).toEqual(stored);
  });
});
