import { describe, expect, it } from "vitest";
import {
  projectProgressIndex,
  projectResumePath,
  projectStageLabel,
} from "./project-navigation";

describe("project navigation", () => {
  it.each([
    ["HOME_DNA_DRAFT", "home-dna", 0, "Đang làm Home DNA"],
    ["ANALYSIS_RUNNING", "analysis", 2, "Đang phân tích"],
    ["LIGHT_RESULT_READY", "results", 2, "Có kết quả đầu tiên"],
    ["CHANGE_PREVIEW", "changes", 3, "Có thay đổi chờ duyệt"],
    ["VERSION_READY", "versions", 4, "Có phiên bản mới"],
    ["PRIVATE_REVIEW", "review", 5, "Đang nhận góp ý riêng"],
  ] as const)(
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
