import { describe, expect, it } from "vitest";
import { parseStoredHomeDna } from "./home-dna-storage";

describe("parseStoredHomeDna", () => {
  it("restores a valid local prototype state", () => {
    expect(
      parseStoredHomeDna(
        JSON.stringify({
          step: 2,
          answers: {
            householdSize: "three_to_four",
            routines: ["cook"],
          },
          showResult: false,
        }),
      ),
    ).toEqual({
      step: 2,
      answers: {
        householdSize: "three_to_four",
        routines: ["cook"],
      },
      showResult: false,
    });
  });

  it("rejects malformed or tampered session values", () => {
    expect(parseStoredHomeDna("not-json")).toBeNull();
    expect(
      parseStoredHomeDna(
        JSON.stringify({
          step: 99,
          answers: { householdSize: "unexpected", routines: ["inject"] },
          showResult: true,
        }),
      ),
    ).toBeNull();
  });
});
