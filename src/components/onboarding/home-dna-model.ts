export type HomeDnaStage =
  | "family"
  | "lifestyle"
  | "priorities"
  | "site"
  | "review";

export type HouseholdSize = "one_to_two" | "three_to_four" | "five_plus";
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
export type SiteMode = "known" | "unknown";
export type SiteKnowledge = "known" | "unknown";
export type Floors = "two" | "three" | "four_plus" | "unknown";
export type BudgetBand = "under_two" | "two_to_three" | "over_three" | "unknown";

export type HomeDnaAnswers = {
  householdSize?: HouseholdSize;
  decisionMakers?: DecisionMaker[];
  routines?: Routine[];
  priorities?: Priority[];
  siteMode?: SiteMode;
  siteDimensions?: SiteKnowledge;
  floors?: Floors;
  budgetBand?: BudgetBand;
};

export type HomeDnaSummary = {
  facts: string[];
  constraints: string[];
  priorities: string[];
  unknowns: string[];
  insight: { title: string; body: string };
};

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

export function validateHomeDnaStage(
  stage: HomeDnaStage,
  answers: HomeDnaAnswers,
): { valid: true } | { valid: false; message: string } {
  if (stage === "family" && !answers.householdSize) {
    return { valid: false, message: "Chọn quy mô gia đình để tiếp tục." };
  }
  if (stage === "lifestyle" && !answers.routines?.length) {
    return {
      valid: false,
      message: "Chọn ít nhất một hoạt động quan trọng với gia đình.",
    };
  }
  if (stage === "priorities" && answers.priorities?.length !== 3) {
    return {
      valid: false,
      message: "Chọn đúng 3 ưu tiên quan trọng nhất để tiếp tục.",
    };
  }
  if (stage === "site") {
    if (!answers.siteMode) {
      return { valid: false, message: "Chọn tình trạng khu đất để tiếp tục." };
    }
    if (answers.siteMode === "known" && !answers.siteDimensions) {
      return {
        valid: false,
        message: "Cho biết bạn đã biết kích thước khu đất hay chưa.",
      };
    }
    if (!answers.floors || !answers.budgetBand) {
      return {
        valid: false,
        message: "Chọn số tầng và khoảng ngân sách, hoặc chọn ‘Chưa biết’.",
      };
    }
  }
  return { valid: true };
}

export function buildHomeDnaSummary(answers: HomeDnaAnswers): HomeDnaSummary {
  const priorities = (answers.priorities ?? []).map(
    (priority) => priorityLabels[priority],
  );
  const facts: string[] = answers.householdSize
    ? [householdLabels[answers.householdSize]]
    : [];
  const constraints: string[] = [];
  const unknowns: string[] = [];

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

  if (answers.siteMode === "known") {
    constraints.push("Đã có thông tin khu đất");
    if (answers.siteDimensions === "unknown") {
      unknowns.push("Kích thước khu đất chưa được cung cấp");
    }
  } else if (answers.siteMode === "unknown") {
    constraints.push("Chưa có đất — concept cần giữ ở mức không phụ thuộc lô cụ thể");
  }

  if (answers.floors === "unknown") {
    unknowns.push("Số tầng chưa được quyết định");
  } else if (answers.floors) {
    constraints.push(floorLabels[answers.floors]);
  }

  if (answers.budgetBand === "unknown") {
    unknowns.push("Khoảng ngân sách chưa xác định");
  } else if (answers.budgetBand) {
    constraints.push(
      `Ngân sách đang cân nhắc: ${budgetLabels[answers.budgetBand]}`,
    );
  }

  const hasSharedSpace = answers.priorities?.includes("shared_space");
  const hasPrivacy = answers.priorities?.includes("privacy");
  const insight =
    hasSharedSpace && hasPrivacy
      ? {
          title: "Có một điểm cần gia đình cân nhắc",
          body: "Hai nhu cầu đang có thể cạnh tranh cùng diện tích: không gian sinh hoạt chung rộng và sự riêng tư khi cần. Home Vision sẽ giữ cả hai hướng để gia đình so sánh thay vì tự chọn thay.",
        }
      : {
          title: "Một điều nên làm rõ trước khi tạo concept",
          body: unknowns.length
            ? `Hiện còn ${unknowns[0].toLocaleLowerCase("vi")}. Home Vision vẫn có thể tiếp tục, nhưng sẽ ghi rõ đây là giả định cần xác minh.`
            : "Ba ưu tiên đã rõ. Bước tiếp theo là kiểm tra chúng có cạnh tranh cùng diện tích hoặc ngân sách hay không.",
        };

  return { facts, constraints, priorities, unknowns, insight };
}
