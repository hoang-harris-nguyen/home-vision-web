export type HomeDnaStage =
  | "family"
  | "lifestyle"
  | "priorities"
  | "site"
  | "review";

export type PrioritySubstep = "SELECT" | "CLASSIFY";
export type HouseholdSize = "one_to_two" | "three_to_four" | "five_plus";
export type SpaceNeed =
  | "young_children"
  | "older_adult"
  | "mobility"
  | "none";
export type DecisionMaker = "partner" | "parents" | "sponsor" | "self";
export type Routine =
  | "cook"
  | "work_study"
  | "host"
  | "care"
  | "quiet_time";
export type Priority =
  | "shared_space"
  | "storage"
  | "privacy"
  | "flexibility"
  | "daylight"
  | "easy_movement";
export type PriorityStatus = "MUST_KEEP" | "FLEXIBLE" | "UNKNOWN";
export type SiteMode = "known" | "unknown";
export type SiteKnowledge = "known" | "unknown";
export type Floors = "two" | "three" | "four_plus" | "unknown";
export type BudgetBand = "under_two" | "two_to_three" | "over_three" | "unknown";

export type HomeDnaAnswers = {
  householdSize?: HouseholdSize;
  spaceNeeds?: SpaceNeed[];
  decisionMakers?: DecisionMaker[];
  routines?: Routine[];
  priorities?: Priority[];
  topPriorities?: Priority[];
  priorityStatus?: Partial<Record<Priority, PriorityStatus>>;
  siteMode?: SiteMode;
  siteDimensions?: SiteKnowledge;
  siteWidthM?: number;
  siteDepthM?: number;
  broadArea?: string;
  floors?: Floors;
  budgetBand?: BudgetBand;
};

export type HomeDnaSummary = {
  facts: string[];
  hardConstraints: string[];
  flexiblePriorities: string[];
  unknowns: string[];
  insight: { title: string; body: string };
};

export type HomeDnaFollowup = {
  id: "SITE_DIMENSIONS" | "FLOORS" | "BUDGET";
  title: string;
  reason: string;
};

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
  const facts: string[] = [];
  const hardConstraints: string[] = [];
  const flexiblePriorities: string[] = [];
  const unknowns: string[] = [];

  if (answers.householdSize) facts.push(householdLabels[answers.householdSize]);
  if (answers.routines?.length) {
    facts.push(
      `Sinh hoạt nổi bật: ${answers.routines
        .map((routine) => routineLabels[routine])
        .join(", ")}`,
    );
  }
  if (answers.decisionMakers?.some((person) => person !== "self")) {
    facts.push("Có người đồng hành cùng quyết định");
  }

  (answers.spaceNeeds ?? [])
    .filter((need): need is Exclude<SpaceNeed, "none"> => need !== "none")
    .forEach((need) => hardConstraints.push(spaceNeedLabels[need]));

  (answers.topPriorities ?? []).forEach((priority) => {
    const status = answers.priorityStatus?.[priority];
    if (status === "MUST_KEEP") hardConstraints.push(priorityLabels[priority]);
    if (status === "FLEXIBLE") flexiblePriorities.push(priorityLabels[priority]);
    if (status === "UNKNOWN") {
      unknowns.push(`${priorityLabels[priority]} chưa được chốt`);
    }
  });

  if (answers.siteMode === "known") {
    hardConstraints.push("Concept có điều kiện theo khu đất đã có");
    if (answers.siteDimensions === "known") {
      facts.push(`Khu đất khoảng ${answers.siteWidthM} × ${answers.siteDepthM} m`);
    } else if (answers.siteDimensions === "unknown") {
      unknowns.push("Kích thước khu đất chưa được cung cấp");
    }
  } else if (answers.siteMode === "unknown") {
    hardConstraints.push("Concept không phụ thuộc một lô đất cụ thể");
    if (answers.broadArea) facts.push(`Khu vực đang cân nhắc: ${answers.broadArea}`);
  }

  if (answers.floors === "unknown") {
    unknowns.push("Số tầng chưa được quyết định");
  } else if (answers.floors) {
    hardConstraints.push(floorLabels[answers.floors]);
  }
  if (answers.budgetBand === "unknown") {
    unknowns.push("Khoảng ngân sách chưa xác định");
  } else if (answers.budgetBand) {
    hardConstraints.push(
      `Ngân sách đang cân nhắc: ${budgetLabels[answers.budgetBand]}`,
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
            ? `Hiện còn ${unknowns[0].toLocaleLowerCase("vi")}. Home Vision vẫn có thể tiếp tục, nhưng sẽ ghi rõ đây là giả định cần xác minh.`
            : "Ba ưu tiên chính đã rõ. Bước tiếp theo là kiểm tra chúng có cạnh tranh cùng diện tích hoặc ngân sách hay không.",
        };

  return { facts, hardConstraints, flexiblePriorities, unknowns, insight };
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
