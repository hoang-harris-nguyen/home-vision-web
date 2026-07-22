import { describe, expect, it } from "vitest";
import {
  projectProgressIndex,
  projectResumePath,
  projectStageLabel,
  type ProjectStage,
} from "./project-navigation";

describe("project navigation", () => {
  const cases = [
    ["READINESS", "home-dna", 0, "Đang xác định mức phù hợp"],
    ["HOME_DNA_DRAFT", "home-dna", 0, "Đang làm Home DNA"],
    ["UNDERSTANDING_REVIEW", "home-dna", 1, "Đang xem lại cách hiểu"],
    ["ANALYSIS_PENDING", "analysis", 2, "Chờ phân tích"],
    ["ANALYSIS_RUNNING", "analysis", 2, "Đang phân tích"],
    ["LIGHT_RESULT_READY", "results", 2, "Có kết quả đầu tiên"],
    ["OVERALL_CONFIRMED", "changes", 3, "Đã xác nhận phương án"],
    ["CHANGE_DRAFT", "changes", 3, "Đang mô tả thay đổi"],
    ["CHANGE_PREVIEW", "changes", 3, "Có thay đổi chờ duyệt"],
    ["VERSION_GENERATING", "versions", 4, "Đang tạo phiên bản mới"],
    ["VERSION_READY", "versions", 4, "Có phiên bản mới"],
    ["PRIVATE_REVIEW", "review", 5, "Đang nhận góp ý riêng"],
    ["COMPLETED", "results", 5, "Đã hoàn thành"],
    ["PAUSED", "results", 2, "Đang tạm dừng"],
  ] as const satisfies ReadonlyArray<
    readonly [ProjectStage, string, number, string]
  >;

  it("locks every generated project stage to an explicit destination", () => {
    expect(cases).toHaveLength(14);
  });

  it.each(cases)(
    "maps %s to its canonical project destination and progress",
    (stage, segment, progressIndex, label) => {
      expect(projectResumePath("project/id", stage)).toBe(
        `/projects/project%2Fid/${segment}`,
      );
      expect(projectProgressIndex(stage)).toBe(progressIndex);
      expect(projectStageLabel(stage)).toBe(label);
    },
  );
});
