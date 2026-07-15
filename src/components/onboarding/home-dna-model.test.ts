import { describe, expect, it } from "vitest";
import {
  buildHomeDnaSummary,
  validateHomeDnaStage,
  type HomeDnaAnswers,
} from "./home-dna-model";

const completeAnswers: HomeDnaAnswers = {
  householdSize: "three_to_four",
  decisionMakers: ["partner"],
  routines: ["cook", "work_study", "host"],
  priorities: ["shared_space", "storage", "privacy"],
  siteMode: "known",
  siteDimensions: "known",
  floors: "three",
  budgetBand: "unknown",
};

describe("validateHomeDnaStage", () => {
  it("requires a household size before leaving the family stage", () => {
    expect(validateHomeDnaStage("family", {})).toEqual({
      valid: false,
      message: "Chọn quy mô gia đình để tiếp tục.",
    });
  });

  it("allows an explicit unknown site dimension", () => {
    expect(
      validateHomeDnaStage("site", {
        siteMode: "known",
        siteDimensions: "unknown",
        floors: "unknown",
        budgetBand: "unknown",
      }),
    ).toEqual({ valid: true });
  });

  it("requires at least one routine and exactly three priorities", () => {
    expect(validateHomeDnaStage("lifestyle", { routines: [] })).toMatchObject({
      valid: false,
    });
    expect(
      validateHomeDnaStage("priorities", {
        priorities: ["shared_space", "privacy"],
      }),
    ).toMatchObject({ valid: false });
    expect(
      validateHomeDnaStage("priorities", {
        priorities: ["shared_space", "privacy", "storage"],
      }),
    ).toEqual({ valid: true });
  });
});

describe("buildHomeDnaSummary", () => {
  it("separates confirmed facts, priorities, constraints and unknowns", () => {
    const summary = buildHomeDnaSummary(completeAnswers);

    expect(summary.facts).toContain("Gia đình 3–4 người");
    expect(summary.facts).toContain(
      "Sinh hoạt nổi bật: nấu ăn, làm việc/học tại nhà, đón người thân và bạn bè",
    );
    expect(summary.facts).toContain("Có người đồng hành cùng quyết định");
    expect(summary.priorities).toEqual([
      "Không gian sinh hoạt chung",
      "Lưu trữ gọn gàng",
      "Riêng tư khi cần",
    ]);
    expect(summary.constraints).toContain("Đã có thông tin khu đất");
    expect(summary.unknowns).toContain("Khoảng ngân sách chưa xác định");
  });

  it("keeps a known budget band visible as a planning constraint", () => {
    const summary = buildHomeDnaSummary({
      ...completeAnswers,
      budgetBand: "two_to_three",
    });

    expect(summary.constraints).toContain("Ngân sách đang cân nhắc: 2–3 tỷ đồng");
  });

  it("surfaces a neutral trade-off when shared space and privacy compete", () => {
    const summary = buildHomeDnaSummary(completeAnswers);

    expect(summary.insight.title).toBe("Có một điểm cần gia đình cân nhắc");
    expect(summary.insight.body).toContain("không gian sinh hoạt chung");
    expect(summary.insight.body).toContain("riêng tư");
  });
});
