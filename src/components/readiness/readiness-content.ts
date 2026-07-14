import type {
  HomeType,
  ProjectStage,
  ReadinessGoal,
  ReadinessResult,
} from "./readiness-model";

type QuestionOption<T extends string> = {
  value: T;
  label: string;
  description: string;
};

export type ReadinessQuestion =
  | {
      id: "homeType";
      legend: string;
      help: string;
      options: QuestionOption<HomeType>[];
    }
  | {
      id: "stage";
      legend: string;
      help: string;
      options: QuestionOption<ProjectStage>[];
    }
  | {
      id: "goal";
      legend: string;
      help: string;
      options: QuestionOption<ReadinessGoal>[];
    };

export const readinessQuestions: ReadinessQuestion[] = [
  {
    id: "homeType",
    legend: "Bạn đang muốn chuẩn bị cho loại nhà nào?",
    help: "Giai đoạn prototype hiện tập trung vào gia đình chuẩn bị xây nhà phố.",
    options: [
      {
        value: "townhouse",
        label: "Nhà phố",
        description: "Xây mới cho gia đình trên khu đất đô thị.",
      },
      {
        value: "villa",
        label: "Biệt thự",
        description: "Nhà ở riêng lẻ có phạm vi và khu đất phức tạp hơn.",
      },
      {
        value: "apartment",
        label: "Căn hộ",
        description: "Chuẩn bị không gian bên trong một căn hộ.",
      },
      {
        value: "renovation",
        label: "Cải tạo nhà hiện có",
        description: "Điều chỉnh công trình đã xây dựng.",
      },
      {
        value: "other",
        label: "Loại khác",
        description: "Công trình thương mại hoặc loại hình khác.",
      },
    ],
  },
  {
    id: "stage",
    legend: "Bạn đang ở giai đoạn nào?",
    help: "Home Vision hữu ích nhất trước khi thiết kế kỹ thuật bắt đầu.",
    options: [
      {
        value: "exploring",
        label: "Đang tìm hiểu về ngôi nhà",
        description: "Chưa cần có khu đất hoặc phương án thiết kế.",
      },
      {
        value: "land_ready",
        label: "Đã có đất, chuẩn bị làm việc với kiến trúc sư",
        description: "Đang cần làm rõ nhu cầu trước buổi trao đổi chuyên môn.",
      },
      {
        value: "designed_or_building",
        label: "Đã có thiết kế hoặc đang thi công",
        description: "Dự án đã đi qua giai đoạn Home Vision hỗ trợ tốt nhất.",
      },
    ],
  },
  {
    id: "goal",
    legend: "Bạn muốn đạt được điều gì trước tiên?",
    help: "Chọn kết quả quan trọng nhất với gia đình ở thời điểm này.",
    options: [
      {
        value: "align_needs",
        label: "Diễn đạt và thống nhất nhu cầu",
        description: "Cùng nhìn vào một bộ nhu cầu và mức ưu tiên rõ ràng.",
      },
      {
        value: "understand_priorities",
        label: "Hiểu ưu tiên và điểm đánh đổi",
        description: "Nhận ra điều gì quan trọng và lựa chọn nào cần cân nhắc.",
      },
      {
        value: "concept_for_architect",
        label: "Có concept để trao đổi với kiến trúc sư",
        description: "Chuẩn bị một tài liệu định hướng cho buổi thảo luận.",
      },
      {
        value: "technical_drawings",
        label: "Cần bản vẽ kỹ thuật hoặc bản vẽ thi công",
        description: "Cần hồ sơ do kiến trúc sư và kỹ sư có chuyên môn thực hiện.",
      },
    ],
  },
];

type OutOfScopeReason = Extract<
  ReadinessResult,
  { status: "out_of_scope" }
>["reason"];

export const outOfScopeContent: Record<
  OutOfScopeReason,
  { title: string; body: string; guidance: string }
> = {
  unsupported_home_type: {
    title: "Home Vision chưa phù hợp với loại dự án này.",
    body: "Prototype hiện chỉ hỗ trợ gia đình chuẩn bị xây mới nhà phố.",
    guidance:
      "Với loại hình bạn chọn, hãy trao đổi trực tiếp với kiến trúc sư có kinh nghiệm phù hợp để xác định phạm vi.",
  },
  project_too_advanced: {
    title: "Dự án của bạn đã qua giai đoạn Home Vision hỗ trợ tốt nhất.",
    body: "Home Vision tập trung làm rõ nhu cầu trước khi thiết kế kỹ thuật bắt đầu.",
    guidance:
      "Nếu đã có thiết kế hoặc đang thi công, hãy trao đổi thay đổi với kiến trúc sư, kỹ sư và đơn vị phụ trách dự án.",
  },
  technical_drawings: {
    title: "Nhu cầu này cần kiến trúc sư và kỹ sư chuyên môn.",
    body: "Home Vision không tạo bản vẽ kỹ thuật, bản vẽ thi công hoặc hồ sơ pháp lý.",
    guidance:
      "Bạn nên làm việc với chuyên gia có đủ năng lực để kiểm tra khu đất, quy chuẩn, kết cấu và kỹ thuật.",
  },
};
