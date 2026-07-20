import type {
  HomeType,
  ProjectStage,
  ReadinessGoal,
  ReadinessResult,
} from "@/components/readiness/readiness-model";
import type { Locale } from "@/lib/i18n";
import { viRuntimeCopy } from "./runtime";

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
    help: "Home Vision hiện tập trung vào gia đình chuẩn bị xây mới nhà phố.",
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
        description:
          "Cần hồ sơ do kiến trúc sư và kỹ sư có chuyên môn thực hiện.",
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
    body: "Home Vision hiện tập trung hỗ trợ gia đình chuẩn bị xây mới nhà phố.",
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

const englishQuestions: ReadinessQuestion[] = [
  {
    id: "homeType",
    legend: "What type of home are you preparing for?",
    help: "Home Vision currently focuses on families preparing to build a townhouse.",
    options: [
      {
        value: "townhouse",
        label: "Townhouse",
        description: "A new urban home for your family.",
      },
      {
        value: "villa",
        label: "Villa",
        description:
          "A detached home with a broader and more complex site scope.",
      },
      {
        value: "apartment",
        label: "Apartment",
        description: "Planning the interior of an apartment.",
      },
      {
        value: "renovation",
        label: "Home renovation",
        description: "Changing an existing building.",
      },
      {
        value: "other",
        label: "Another type",
        description: "A commercial project or another building type.",
      },
    ],
  },
  {
    id: "stage",
    legend: "What stage is your project at?",
    help: "Home Vision is most useful before technical design begins.",
    options: [
      {
        value: "exploring",
        label: "Exploring what the home should be",
        description: "No site or design proposal is required yet.",
      },
      {
        value: "land_ready",
        label: "Site ready, preparing to meet an architect",
        description:
          "You need to clarify requirements before a professional consultation.",
      },
      {
        value: "designed_or_building",
        label: "Already designed or under construction",
        description:
          "The project has passed the stage where Home Vision is most useful.",
      },
    ],
  },
  {
    id: "goal",
    legend: "What would you like to achieve first?",
    help: "Choose the outcome that matters most to your family right now.",
    options: [
      {
        value: "align_needs",
        label: "Express and align our needs",
        description: "Create one clear view of needs and priorities.",
      },
      {
        value: "understand_priorities",
        label: "Understand priorities and trade-offs",
        description: "See what matters and which choices need consideration.",
      },
      {
        value: "concept_for_architect",
        label: "Prepare a concept for an architect",
        description: "Create a direction-setting document for discussion.",
      },
      {
        value: "technical_drawings",
        label: "Get technical or construction drawings",
        description:
          "Obtain documents prepared by qualified architects and engineers.",
      },
    ],
  },
];

const englishOutOfScopeContent: typeof outOfScopeContent = {
  unsupported_home_type: {
    title: "Home Vision does not yet fit this project type.",
    body: "Home Vision currently focuses on families preparing to build a new townhouse.",
    guidance:
      "For the selected project type, speak directly with an architect who has relevant experience to define the scope.",
  },
  project_too_advanced: {
    title: "Your project is beyond the stage Home Vision supports best.",
    body: "Home Vision focuses on clarifying needs before technical design begins.",
    guidance:
      "If design or construction is underway, discuss changes with the architect, engineers, and the team responsible for the project.",
  },
  technical_drawings: {
    title: "This need requires qualified architects and engineers.",
    body: "Home Vision does not create technical drawings, construction drawings, or legal documents.",
    guidance:
      "Work with qualified professionals who can check the site, regulations, structure, and technical systems.",
  },
};

const readinessUi = {
  vi: {
    progress: (current: number, total: number) =>
      `Câu hỏi ${current} trong ${total}`,
    title: "Kiểm tra mức độ phù hợp",
    storageNote: "Câu trả lời chỉ được lưu tạm trong phiên trình duyệt này.",
    required: "Hãy chọn một câu trả lời để tiếp tục.",
    back: "Quay lại",
    home: "Về trang chủ",
    continue: "Tiếp tục",
    result: "Xem kết quả",
    resultLabel: "Kết quả kiểm tra",
    qualifiedTitle: "Home Vision phù hợp với giai đoạn hiện tại của bạn.",
    qualifiedBody:
      "Home Vision có thể giúp gia đình làm rõ nhu cầu và tạo concept để thảo luận. Kết quả không phải bản vẽ thi công và cần kiến trúc sư kiểm tra.",
    prototype:
      "Tài khoản giúp lưu và tiếp tục, kiểm soát dữ liệu riêng tư của dự án, đồng thời giữ lại lịch sử quyết định. Ba câu trả lời này sẽ được mang sang bước tiếp theo.",
    sampleBrief: "Xem Home Vision Brief mẫu",
    restart: "Làm lại kiểm tra",
    adjust: "Điều chỉnh câu trả lời",
    reflectionLabel: "Home Vision đang hiểu",
    reflectionEmpty:
      "Chưa có câu trả lời. Home Vision chỉ phản hồi những gì bạn đã cung cấp.",
    reflectionNote:
      "Các câu trả lời được giữ qua bước đăng nhập để bạn không phải nhập lại.",
    stageLabel: "Tiến trình kiểm tra mức độ phù hợp",
    stageNames: [
      "Loại dự án",
      "Giai đoạn",
      "Mục tiêu",
      "Kết quả",
      "Lưu tiến trình",
      "Home DNA",
    ],
    createProject: {
      register: viRuntimeCopy["components_readiness_readinessResult.copy001"],
      title: "Lưu thành dự án riêng tư",
      body: "Đặt tên để tiếp tục sang Home DNA. Hai xác nhận dưới đây luôn cần được bạn chủ động chọn.",
      formLabel: "Tạo dự án Home Vision",
      nameLabel: "Tên dự án",
      nameHint: "Dùng một tên dễ nhận ra, không cần nhập địa chỉ.",
      privacyConsent: "Tôi đồng ý với chính sách riêng tư",
      conceptConsent:
        "Tôi hiểu đây là concept, không phải hồ sơ thi công",
      validationSummary:
        "Kiểm tra lại thông tin: nhập tên dự án và chọn cả hai xác nhận.",
      sessionExpired: "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại rồi thử tiếp.",
      genericError:
        "Chưa thể tạo dự án. Thông tin của bạn vẫn được giữ để thử lại.",
      submit: "Tạo dự án",
      submitting: "Đang tạo dự án…",
    },
    summaryNames: ["Dự án", "Giai đoạn", "Điều cần trước tiên"],
    valueTitles: [
      "Mô tả cách gia đình sống",
      "Nhận Home DNA có cấu trúc",
      "Concept để thảo luận",
    ],
    valueBodies: [
      "Không bắt đầu bằng thuật ngữ kiến trúc hoặc danh sách phòng.",
      "Thấy ưu tiên, trade-off và thông tin còn thiếu.",
      "Không thay thế kiến trúc sư, kỹ sư hoặc hồ sơ thi công.",
    ],
  },
  en: {
    progress: (current: number, total: number) =>
      `Question ${current} of ${total}`,
    title: "Check your fit",
    storageNote: "Answers are stored only for this browser session.",
    required: "Choose an answer to continue.",
    back: "Back",
    home: "Back to home",
    continue: "Continue",
    result: "View result",
    resultLabel: "Readiness result",
    qualifiedTitle: "Home Vision fits your current project stage.",
    qualifiedBody:
      "Home Vision can help your family clarify needs and create a concept for discussion. The result is not a construction drawing and still needs an architect's review.",
    prototype:
      "An account lets you save and resume, control private project data, and keep a decision record. These three answers will continue with you.",
    sampleBrief: "View a sample Home Vision Brief",
    restart: "Restart check",
    adjust: "Adjust answers",
    reflectionLabel: "What Home Vision understands",
    reflectionEmpty:
      "No answer yet. Home Vision only reflects what you provide.",
    reflectionNote:
      "Your answers continue through sign-in, so you do not have to enter them again.",
    stageLabel: "Fit-check progress",
    stageNames: [
      "Project type",
      "Stage",
      "Goal",
      "Result",
      "Save progress",
      "Home DNA",
    ],
    createProject: {
      register: "Start clarifying your needs",
      title: "Save this as a private project",
      body: "Name the project to continue to Home DNA. You must actively select both acknowledgements below.",
      formLabel: "Create a Home Vision project",
      nameLabel: "Project name",
      nameHint: "Use a recognizable name. You do not need to enter an address.",
      privacyConsent: "I agree to the privacy policy",
      conceptConsent:
        "I understand this is a concept, not construction documentation",
      validationSummary:
        "Check the form: enter a project name and select both acknowledgements.",
      sessionExpired: "Your session has expired. Sign in again, then retry.",
      genericError:
        "The project could not be created. Your information is still here for another try.",
      submit: "Create project",
      submitting: "Creating project…",
    },
    summaryNames: ["Project", "Stage", "First need"],
    valueTitles: [
      "Describe how your family lives",
      "Receive structured Home DNA",
      "A concept for discussion",
    ],
    valueBodies: [
      "Start with daily life, not architectural terminology or a room list.",
      "See priorities, trade-offs, and missing information.",
      "This does not replace architects, engineers, or construction documents.",
    ],
  },
} as const;

export const readinessPageCopy = {
  vi: {
    skip: "Bỏ qua đến nội dung chính",
    homeLabel: "Trang chủ Home Vision",
    backHome: "Về trang chủ",
    eyebrow: "Readiness check",
    title: "Ba câu hỏi để biết Home Vision có phù hợp.",
    intro:
      "Không cần đăng nhập. Không yêu cầu địa chỉ, giấy tờ đất hoặc thông tin tài chính của gia đình.",
    boundaryTitle: "Phạm vi cần rõ trước khi bắt đầu",
    boundary:
      "Home Vision hỗ trợ làm rõ nhu cầu và tạo concept để thảo luận. Không thay thế kiến trúc sư, kỹ sư hoặc hồ sơ thiết kế thi công.",
  },
  en: {
    skip: "Skip to main content",
    homeLabel: "Home Vision home page",
    backHome: "Back to home",
    eyebrow: "Readiness check",
    title: "Three questions to see whether Home Vision fits.",
    intro:
      "No sign-in required. We do not ask for an address, land documents, or family financial information.",
    boundaryTitle: "Scope to understand before you begin",
    boundary:
      "Home Vision helps clarify needs and create a concept for discussion. It does not replace architects, engineers, or construction documents.",
  },
} as const;

export function getReadinessContent(locale: Locale) {
  return {
    questions: locale === "en" ? englishQuestions : readinessQuestions,
    outOfScope: locale === "en" ? englishOutOfScopeContent : outOfScopeContent,
    ui: readinessUi[locale],
  };
}
