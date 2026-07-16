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
  insight: { title: string; body: string };
};

export type ConfirmedHomeDnaSnapshot = Readonly<
  components["schemas"]["ConfirmedUnderstandingDto"]
>;

export type HomeDnaFollowup = components["schemas"]["HomeDnaFollowupDto"];

export type HomeDnaValidation =
  | { valid: true }
  | { valid: false; field: string; message: string };

const householdLabels: Record<HouseholdSize, string> = {
  one_to_two: "Gia đình 1–2 người",
  three_to_four: "Gia đình 3–4 người",
  five_plus: "Gia đình từ 5 người",
};

const routineLabels: Record<Routine, string> = {
  cook: "nấu ăn",
  work_study: "làm việc/học tại nhà",
  host: "đón người thân và bạn bè",
  care: "chăm trẻ nhỏ hoặc người lớn tuổi",
  quiet_time: "nghỉ ngơi trong không gian riêng",
};

export const priorityLabels: Record<Priority, string> = {
  shared_space: "Không gian sinh hoạt chung",
  storage: "Lưu trữ gọn gàng",
  privacy: "Riêng tư khi cần",
  flexibility: "Không gian linh hoạt theo thời gian",
  daylight: "Ánh sáng tự nhiên",
  easy_movement: "Di chuyển thuận tiện",
};

const spaceNeedLabels: Record<Exclude<SpaceNeed, "none">, string> = {
  young_children: "Cần lưu ý an toàn và khả năng quan sát trẻ nhỏ",
  older_adult: "Cần lưu ý khả năng tiếp cận cho người lớn tuổi",
  mobility: "Khả năng di chuyển cần được ưu tiên",
};

const floorLabels: Record<Exclude<Floors, "unknown">, string> = {
  two: "Đang cân nhắc 2 tầng",
  three: "Đang cân nhắc 3 tầng",
  four_plus: "Đang cân nhắc từ 4 tầng",
};

const budgetLabels: Record<Exclude<BudgetBand, "unknown">, string> = {
  under_two: "Dưới 2 tỷ đồng",
  two_to_three: "2–3 tỷ đồng",
  over_three: "Trên 3 tỷ đồng",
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
    return invalid("household-size", "Chọn quy mô gia đình để tiếp tục.");
  }

  if (stage === "lifestyle") {
    const routineCount = answers.routines?.length ?? 0;
    if (routineCount < 1 || routineCount > 5) {
      return invalid("routines", "Chọn từ 1 đến 5 tình huống sống.");
    }
  }

  if (stage === "priorities") {
    const candidates = answers.priorities ?? [];
    if (candidates.length < 3 || candidates.length > 5) {
      return invalid(
        "candidate-priorities",
        "Chọn từ 3 đến 5 điều gia đình muốn cân nhắc.",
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
        "Chọn đúng ba ưu tiên chính theo thứ tự Top 1 đến Top 3.",
      );
    }
    if (candidates.some((priority) => !answers.priorityStatus?.[priority])) {
      return invalid(
        "priority-status",
        "Phân loại mức linh hoạt cho từng điều đã chọn.",
      );
    }
  }

  if (stage === "site") {
    if (!answers.siteMode) {
      return invalid("site-mode", "Chọn tình trạng khu đất để tiếp tục.");
    }
    if (answers.siteMode === "known") {
      if (!answers.siteDimensions) {
        return invalid(
          "site-dimensions-knowledge",
          "Cho biết bạn đã biết kích thước khu đất hay chưa.",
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
          "Nhập chiều rộng và chiều dài lớn hơn 0, hoặc chọn ‘Chưa biết’.",
        );
      }
    }
    if (answers.siteMode === "unknown" && !answers.broadArea?.trim()) {
      return invalid("broad-area", "Chọn khu vực ở mức rộng để tiếp tục.");
    }
    if (!answers.floors || !answers.budgetBand) {
      return invalid(
        "site-scope",
        "Chọn số tầng và khoảng ngân sách, hoặc chọn ‘Chưa biết’.",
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
  const item = (text: string, editSection: HomeDnaEditSection) => ({ text, editSection });

  if (answers.householdSize) facts.push(item(householdLabels[answers.householdSize], "family"));
  if (answers.routines?.length) {
    facts.push(
      item(
        `Sinh hoạt nổi bật: ${answers.routines
          .map((routine) => routineLabels[routine])
          .join(", ")}`,
        "lifestyle",
      ),
    );
  }
  if (answers.decisionMakers?.some((person) => person !== "self")) {
    facts.push(item("Có người đồng hành cùng quyết định", "family"));
  }

  (answers.spaceNeeds ?? [])
    .filter((need): need is Exclude<SpaceNeed, "none"> => need !== "none")
    .forEach((need) => hardConstraints.push(item(spaceNeedLabels[need], "family")));

  (answers.priorities ?? []).forEach((priority) => {
    const status = answers.priorityStatus?.[priority];
    if (status === "MUST_KEEP") hardConstraints.push(item(priorityLabels[priority], "priorities"));
    if (status === "FLEXIBLE") flexiblePriorities.push(item(priorityLabels[priority], "priorities"));
    if (status === "UNKNOWN") {
      unknowns.push(item(`${priorityLabels[priority]} chưa được chốt`, "priorities"));
    }
  });

  if (answers.siteMode === "known") {
    hardConstraints.push(item("Concept có điều kiện theo khu đất đã có", "site"));
    if (answers.siteDimensions === "known") {
      facts.push(item(`Khu đất khoảng ${answers.siteWidthM} × ${answers.siteDepthM} m`, "site"));
    } else if (answers.siteDimensions === "unknown") {
      unknowns.push(item("Kích thước khu đất chưa được cung cấp", "site"));
    }
  } else if (answers.siteMode === "unknown") {
    hardConstraints.push(item("Concept không phụ thuộc một lô đất cụ thể", "site"));
    if (answers.broadArea) facts.push(item(`Khu vực đang cân nhắc: ${answers.broadArea}`, "site"));
  }

  if (answers.floors === "unknown") {
    unknowns.push(item("Số tầng chưa được quyết định", "site"));
  } else if (answers.floors) {
    hardConstraints.push(item(floorLabels[answers.floors], "site"));
  }
  if (answers.budgetBand === "unknown") {
    unknowns.push(item("Khoảng ngân sách chưa xác định", "site"));
  } else if (answers.budgetBand) {
    hardConstraints.push(
      item(`Ngân sách đang cân nhắc: ${budgetLabels[answers.budgetBand]}`, "site"),
    );
  }

  const topPriorities = answers.topPriorities ?? [];
  const hasSharedSpace = topPriorities.includes("shared_space");
  const hasPrivacy = topPriorities.includes("privacy");
  const insight =
    hasSharedSpace && hasPrivacy
      ? {
          title: "Có một điểm cần gia đình cân nhắc",
          body: "Hai nhu cầu đang có thể cạnh tranh cùng diện tích: không gian sinh hoạt chung rộng và sự riêng tư khi cần. Đây là giả thuyết để gia đình kiểm tra, không phải kết luận.",
        }
      : {
          title: "Một điều nên làm rõ trước khi tạo concept",
          body: unknowns.length
            ? `Hiện còn ${unknowns[0].text.toLocaleLowerCase("vi")}. Home Vision vẫn có thể tiếp tục, nhưng sẽ ghi rõ đây là giả định cần xác minh.`
            : "Ba ưu tiên chính đã rõ. Bước tiếp theo là kiểm tra chúng có cạnh tranh cùng diện tích hoặc ngân sách hay không.",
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
      title: "Bạn muốn tiếp tục khi chưa có kích thước khu đất?",
      reason:
        "Kích thước có thể thay đổi zoning; kết quả sẽ ghi rõ giả định này cần được xác minh.",
    });
  }
  if (answers.floors === "unknown") {
    questions.push({
      id: "FLOORS",
      title: "Gia đình muốn giữ số tầng ở trạng thái chưa quyết định?",
      reason:
        "Số tầng ảnh hưởng phân bổ không gian, nhưng Home Vision không cần đoán để tiếp tục.",
    });
  }
  if (answers.budgetBand === "unknown") {
    questions.push({
      id: "BUDGET",
      title: "Bạn muốn giữ ngân sách ở trạng thái chưa xác định?",
      reason:
        "Home Vision sẽ không dùng một con số giả định để tạo recommendation.",
    });
  }
  return questions.slice(0, 3);
}
