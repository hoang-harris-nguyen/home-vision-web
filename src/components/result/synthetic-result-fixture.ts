import type {
  ConflictView,
  DiagramState,
  InputReference,
  LightResultView,
  RecommendationView,
} from "./result-flow-model";
import { mockUuid } from "@/api/mock-contract";

const refs: Record<string, InputReference> = {
  shared: {
    kind: "PRIORITY",
    id: mockUuid("priority-shared-space"),
    label: "Ưu tiên #1 · Không gian sinh hoạt chung",
  },
  storage: {
    kind: "PRIORITY",
    id: mockUuid("priority-storage"),
    label: "Ưu tiên #2 · Lưu trữ gọn gàng",
  },
  privacy: {
    kind: "PRIORITY",
    id: mockUuid("priority-privacy"),
    label: "Ưu tiên #3 · Riêng tư khi cần",
  },
  cooking: {
    kind: "FACT",
    id: mockUuid("routine-cooking"),
    label: "Thói quen · Nấu ăn thường xuyên",
  },
  land: {
    kind: "UNKNOWN",
    id: mockUuid("unknown-site-dimensions"),
    label: "Khu đất · Chưa có kích thước",
  },
};

const conflict: ConflictView = {
  id: mockUuid("conflict-shared-privacy"),
  title:
    "Sinh hoạt chung rộng và riêng tư đều quan trọng—nhưng cùng cạnh tranh diện tích.",
  explanation:
    "Nếu mở hoàn toàn tầng sinh hoạt, gia đình có nhiều kết nối hơn nhưng ít vùng rút lui khi có khách hoặc lịch sinh hoạt khác nhau.",
  inputRefs: [refs.shared, refs.privacy, refs.land],
  paths: [
    {
      title: "Hướng A · Kết nối ưu tiên",
      benefit: "Duy trì một vùng sinh hoạt liên tục cho thời gian chung.",
      costOrTradeOff:
        "Riêng tư cần được xử lý bằng tầng hoặc khoảng đệm, tùy khu đất.",
    },
    {
      title: "Hướng B · Cân bằng linh hoạt",
      benefit: "Vách trượt hoặc vùng chuyển tiếp tạo chỗ rút lui khi cần.",
      costOrTradeOff: "Cảm giác rộng liên tục sẽ giảm.",
    },
  ],
  confidence: "MEDIUM",
  missingInformation: ["Kích thước và hướng tiếp cận khu đất"],
};

const recommendations: RecommendationView[] = [
  {
    id: mockUuid("recommendation-shared-core"),
    rank: 1,
    title: "Tổ chức một lõi sinh hoạt chung liên tục.",
    rationale:
      "Giữ bếp–ăn–khách gần nhau để hỗ trợ nấu ăn thường xuyên và thời gian gia đình.",
    inputRefs: [refs.shared, refs.cooking],
    expectedBenefit:
      "Rút ngắn đường di chuyển và giữ tương tác khi một người nấu, người khác sinh hoạt.",
    tradeOffs: ["Tiếng ồn và mùi có thể rõ hơn nếu không có khoảng đệm."],
    confidence: "MEDIUM",
    confidenceReason:
      "Logic công năng có căn cứ, nhưng kích thước khu đất vẫn chưa biết.",
    professionalChecks: [
      "Thông gió và thoát hiểm",
      "Kết cấu và kích thước lối đi",
      "Quy định địa phương",
    ],
    nextQuestion:
      "Khi có khách, gia đình muốn người đang nấu vẫn kết nối hay có thể tách bếp một phần?",
  },
  {
    id: mockUuid("recommendation-activity-storage"),
    rank: 2,
    title: "Đặt lưu trữ tại điểm phát sinh hoạt động.",
    rationale:
      "Đồ dùng thường ngày nên ở gần nơi sử dụng thay vì đi qua lối chính.",
    inputRefs: [refs.storage, refs.cooking],
    expectedBenefit: "Giữ bề mặt sinh hoạt gọn và giảm quãng di chuyển.",
    tradeOffs: ["Chiều sâu tủ có thể làm giảm diện tích thao tác."],
    confidence: "MEDIUM",
    confidenceReason: "Phù hợp với ưu tiên lưu trữ, chưa có kích thước để định lượng.",
    professionalChecks: ["Chiều sâu tủ", "Khoảng mở cánh và lối đi"],
    nextQuestion: null,
  },
  {
    id: mockUuid("recommendation-privacy-buffer"),
    rank: 3,
    title: "Tạo một khoảng đệm trước vùng riêng tư.",
    rationale:
      "Không để cửa phòng riêng mở trực tiếp vào vùng khách hoặc bàn ăn.",
    inputRefs: [refs.privacy, refs.shared],
    expectedBenefit: "Giảm giao cắt tầm nhìn và tiếng ồn.",
    tradeOffs: ["Khoảng đệm sử dụng một phần diện tích có thể ở được."],
    confidence: "MEDIUM",
    confidenceReason: "Quan hệ zoning hợp lý, vị trí cụ thể phụ thuộc khu đất.",
    professionalChecks: ["Chiếu sáng", "Thông gió", "Bề rộng giao thông"],
    nextQuestion: null,
  },
];

const diagram: DiagramState = {
  schemaVersion: 1,
  zones: [
    {
      id: mockUuid("zone-shared"),
      label: "Sinh hoạt chung",
      role: "COMMON",
      requirementRefs: [refs.shared.id],
    },
    {
      id: mockUuid("zone-kitchen"),
      label: "Bếp + ăn",
      role: "SERVICE",
      requirementRefs: [refs.cooking.id, refs.storage.id],
    },
    {
      id: mockUuid("zone-buffer"),
      label: "Khoảng đệm + lưu trữ",
      role: "BUFFER",
      requirementRefs: [refs.privacy.id, refs.storage.id],
    },
    {
      id: mockUuid("zone-private"),
      label: "Vùng yên tĩnh",
      role: "PRIVATE",
      requirementRefs: [refs.privacy.id],
    },
  ],
  relationships: [
    { fromZoneId: mockUuid("zone-shared"), toZoneId: mockUuid("zone-kitchen"), kind: "CONNECTED" },
    { fromZoneId: mockUuid("zone-shared"), toZoneId: mockUuid("zone-buffer"), kind: "ADJACENT" },
    { fromZoneId: mockUuid("zone-buffer"), toZoneId: mockUuid("zone-private"), kind: "BUFFERED" },
  ],
  assumptions: [
    "Có thể phân tách vùng chung và vùng riêng theo chiều sâu hoặc theo tầng.",
  ],
};

export function createSyntheticResultFixture(projectId: string): LightResultView {
  return {
    id: mockUuid(`${projectId}:result:1`),
    projectVersionId: mockUuid(`${projectId}:version:1`),
    conceptSummary:
      "Concept ưu tiên một lõi sinh hoạt chung, lưu trữ theo hoạt động và khoảng đệm riêng tư.",
    recommendations,
    insight: { kind: "CONFLICT", conflict },
    diagram,
    assumptions: [
      "Kích thước khu đất chưa được cung cấp",
      "Khoảng ngân sách chưa xác định",
    ],
    professionalChecks: [
      "Quy hoạch và pháp lý khu đất",
      "Kết cấu, thông gió và thoát hiểm",
    ],
    ahaDecision: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}
