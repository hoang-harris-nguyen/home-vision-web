import { describe, expect, it } from "vitest";
import {
  buildConditionalFollowups,
  buildHomeDnaSummary,
  createConfirmedHomeDnaSnapshot,
  validateHomeDnaStage,
  type HomeDnaAnswers,
} from "./home-dna-model";

const completeAnswers: HomeDnaAnswers = {
  householdSize: "three_to_four",
  spaceNeeds: ["older_adult"],
  decisionMakers: ["partner"],
  routines: ["cook", "work_study", "host"],
  priorities: ["shared_space", "storage", "privacy", "daylight"],
  topPriorities: ["shared_space", "privacy", "daylight"],
  priorityStatus: {
    shared_space: "MUST_KEEP",
    storage: "FLEXIBLE",
    privacy: "FLEXIBLE",
    daylight: "UNKNOWN",
  },
  siteMode: "known",
  siteDimensions: "known",
  siteWidthM: 5,
  siteDepthM: 20,
  floors: "three",
  budgetBand: "unknown",
};

describe("validateHomeDnaStage", () => {
  it("requires household size before leaving FAMILY", () => {
    expect(validateHomeDnaStage("family", {})).toEqual({
      valid: false,
      field: "household-size",
      message: "Chọn quy mô gia đình để tiếp tục.",
    });
  });

  it("accepts one to five routines and rejects a sixth", () => {
    expect(
      validateHomeDnaStage("lifestyle", { routines: ["cook"] }),
    ).toEqual({ valid: true });
    expect(
      validateHomeDnaStage("lifestyle", {
        routines: ["cook", "work_study", "host", "care", "quiet_time", "cook"],
      }),
    ).toMatchObject({ valid: false, field: "routines" });
  });

  it("requires three to five candidates before priority classification", () => {
    expect(
      validateHomeDnaStage(
        "priorities",
        { priorities: ["shared_space", "privacy"] },
        "SELECT",
      ),
    ).toMatchObject({ valid: false, field: "candidate-priorities" });
    expect(
      validateHomeDnaStage(
        "priorities",
        {
          priorities: ["shared_space", "privacy", "daylight"],
        },
        "SELECT",
      ),
    ).toEqual({ valid: true });
  });

  it("requires an ordered Top 3 drawn from candidates and a status for every candidate", () => {
    expect(
      validateHomeDnaStage(
        "priorities",
        {
          priorities: ["shared_space", "privacy", "daylight"],
          topPriorities: ["shared_space", "privacy", "storage"],
          priorityStatus: {
            shared_space: "MUST_KEEP",
            privacy: "FLEXIBLE",
            daylight: "UNKNOWN",
          },
        },
        "CLASSIFY",
      ),
    ).toMatchObject({ valid: false, field: "top-priorities" });
    expect(validateHomeDnaStage("priorities", completeAnswers, "CLASSIFY")).toEqual({
      valid: true,
    });
  });

  it("accepts explicit unknown dimensions, floors and budget for a known site", () => {
    expect(
      validateHomeDnaStage("site", {
        siteMode: "known",
        siteDimensions: "unknown",
        floors: "unknown",
        budgetBand: "unknown",
      }),
    ).toEqual({ valid: true });
  });

  it("requires positive dimensions when the user says dimensions are known", () => {
    expect(
      validateHomeDnaStage("site", {
        siteMode: "known",
        siteDimensions: "known",
        siteWidthM: 0,
        siteDepthM: 20,
        floors: "three",
        budgetBand: "two_to_three",
      }),
    ).toMatchObject({ valid: false, field: "site-dimensions" });
  });

  it("requires only a broad area for SITE_UNKNOWN", () => {
    expect(
      validateHomeDnaStage("site", {
        siteMode: "unknown",
        broadArea: " ",
        floors: "unknown",
        budgetBand: "unknown",
      }),
    ).toMatchObject({ valid: false, field: "broad-area" });
    expect(
      validateHomeDnaStage("site", {
        siteMode: "unknown",
        broadArea: "Đà Nẵng",
        floors: "unknown",
        budgetBand: "unknown",
      }),
    ).toEqual({ valid: true });
  });
});

describe("buildHomeDnaSummary", () => {
  it("separates facts, hard constraints, flexible priorities and unknowns", () => {
    const summary = buildHomeDnaSummary(completeAnswers);

    expect(summary.facts.map((item) => item.text)).toContain("Gia đình 3–4 người");
    expect(summary.facts.map((item) => item.text)).toContain("Có người đồng hành cùng quyết định");
    expect(summary.hardConstraints.map((item) => item.text)).toContain("Không gian sinh hoạt chung");
    expect(summary.hardConstraints.map((item) => item.text)).toContain("Cần lưu ý khả năng tiếp cận cho người lớn tuổi");
    expect(summary.flexiblePriorities.map((item) => item.text)).toEqual([
      "Lưu trữ gọn gàng",
      "Riêng tư khi cần",
    ]);
    expect(summary.unknowns.map((item) => item.text)).toContain("Ánh sáng tự nhiên chưa được chốt");
    expect(summary.unknowns.map((item) => item.text)).toContain("Khoảng ngân sách chưa xác định");
  });

  it("keeps MUST_KEEP candidates hard even when they are outside Top 3", () => {
    const summary = buildHomeDnaSummary({
      ...completeAnswers,
      topPriorities: ["shared_space", "privacy", "daylight"],
      priorityStatus: {
        ...completeAnswers.priorityStatus,
        storage: "MUST_KEEP",
      },
    });

    expect(summary.hardConstraints).toContainEqual({
      text: "Lưu trữ gọn gàng",
      editSection: "priorities",
    });
  });

  it("records item-level edit provenance for mixed summary groups", () => {
    const summary = buildHomeDnaSummary(completeAnswers);

    expect(summary.facts).toContainEqual({
      text: "Gia đình 3–4 người",
      editSection: "family",
    });
    expect(summary.facts).toContainEqual({
      text: expect.stringContaining("Sinh hoạt nổi bật"),
      editSection: "lifestyle",
    });
    expect(summary.facts).toContainEqual({
      text: "Khu đất khoảng 5 × 20 m",
      editSection: "site",
    });
    expect(summary.unknowns).toContainEqual({
      text: "Ánh sáng tự nhiên chưa được chốt",
      editSection: "priorities",
    });
    expect(summary.unknowns).toContainEqual({
      text: "Khoảng ngân sách chưa xác định",
      editSection: "site",
    });
  });

  it("surfaces a neutral hypothesis when shared space and privacy compete", () => {
    const summary = buildHomeDnaSummary(completeAnswers);

    expect(summary.insight.title).toBe("Có một điểm cần gia đình cân nhắc");
    expect(summary.insight.body).toContain("có thể cạnh tranh");
  });
});

describe("createConfirmedHomeDnaSnapshot", () => {
  it("creates an immutable mock that satisfies the confirmed API contract", () => {
    const source = structuredClone(completeAnswers);
    const snapshot = createConfirmedHomeDnaSnapshot(source);
    source.routines?.push("quiet_time");

    expect(snapshot.projectStage).toBe("UNDERSTANDING_REVIEW");
    expect(snapshot.snapshotId).toBe("00000000-0000-4000-8000-000000000001");
    expect(snapshot.answers.routines).toEqual(["cook", "work_study", "host"]);
    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(Object.isFrozen(snapshot.answers)).toBe(true);
    expect(Object.isFrozen(snapshot.answers.routines)).toBe(true);
  });
});

describe("buildConditionalFollowups", () => {
  it("returns at most three reasoned questions for material unknowns", () => {
    const questions = buildConditionalFollowups({
      ...completeAnswers,
      siteDimensions: "unknown",
      siteWidthM: undefined,
      siteDepthM: undefined,
      floors: "unknown",
      budgetBand: "unknown",
    });

    expect(questions).toHaveLength(3);
    expect(questions.map((question) => question.id)).toEqual([
      "SITE_DIMENSIONS",
      "FLOORS",
      "BUDGET",
    ]);
    expect(questions.every((question) => question.reason.length > 0)).toBe(true);
  });
});
