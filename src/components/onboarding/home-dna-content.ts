import type {
  BudgetBand,
  DecisionMaker,
  Floors,
  HouseholdSize,
  Priority,
  Routine,
} from "./home-dna-model";

export type Choice<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

export const householdChoices: Choice<HouseholdSize>[] = [
  { value: "one_to_two", label: "1–2 người" },
  { value: "three_to_four", label: "3–4 người" },
  { value: "five_plus", label: "Từ 5 người" },
];

export const decisionMakerChoices: Choice<DecisionMaker>[] = [
  { value: "self", label: "Tôi là người quyết định chính" },
  { value: "partner", label: "Vợ/chồng hoặc người đồng hành" },
  { value: "parents", label: "Bố mẹ hoặc người thân" },
  { value: "sponsor", label: "Người cùng tài trợ dự án" },
];

export const routineChoices: Choice<Routine>[] = [
  {
    value: "cook",
    label: "Nấu ăn thường xuyên",
    description: "Bếp và việc dùng bữa là một phần quan trọng trong ngày.",
  },
  {
    value: "work_study",
    label: "Làm việc hoặc học tại nhà",
    description: "Cần tập trung, ánh sáng và kiểm soát tiếng ồn.",
  },
  {
    value: "host",
    label: "Đón bạn bè hoặc gia đình",
    description: "Không gian chung cần linh hoạt khi có nhiều người.",
  },
  {
    value: "care",
    label: "Chăm trẻ nhỏ hoặc người lớn tuổi",
    description: "Di chuyển và quan sát thuận tiện là ưu tiên.",
  },
  {
    value: "quiet_time",
    label: "Cần khoảng riêng để nghỉ ngơi",
    description: "Sự riêng tư và yên tĩnh có ý nghĩa với gia đình.",
  },
];

export const priorityChoices: Choice<Priority>[] = [
  { value: "shared_space", label: "Không gian sinh hoạt chung" },
  { value: "storage", label: "Lưu trữ gọn gàng" },
  { value: "privacy", label: "Riêng tư khi cần" },
  { value: "flexibility", label: "Không gian linh hoạt theo thời gian" },
  { value: "daylight", label: "Ánh sáng tự nhiên" },
  { value: "easy_movement", label: "Di chuyển thuận tiện" },
];

export const floorChoices: Choice<Floors>[] = [
  { value: "two", label: "2 tầng" },
  { value: "three", label: "3 tầng" },
  { value: "four_plus", label: "Từ 4 tầng" },
  { value: "unknown", label: "Chưa quyết định số tầng" },
];

export const budgetChoices: Choice<BudgetBand>[] = [
  { value: "under_two", label: "Dưới 2 tỷ đồng" },
  { value: "two_to_three", label: "Từ 2–3 tỷ đồng" },
  { value: "over_three", label: "Trên 3 tỷ đồng" },
  { value: "unknown", label: "Chưa xác định ngân sách" },
];

export const stageNames = [
  "Gia đình",
  "Cách sống",
  "Điều quan trọng",
  "Khu đất",
  "Kiểm tra lại",
] as const;
