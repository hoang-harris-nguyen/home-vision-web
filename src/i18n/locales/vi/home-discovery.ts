export const homeDiscoveryCopy = {
  backToProject: "Về tổng quan dự án",
  continueLater: "Tiếp tục sau",
  stageLabel: "Ba bước để hiểu điều bạn cần",
  foundation: "Điều quan trọng",
  foundationDetail: "Điều quan trọng với bạn",
  deepen: "Hiểu sâu hơn",
  deepenDetail: "Dựa trên điều bạn vừa chia sẻ",
  validate: "Kiểm tra lại",
  validateDetail: "Làm rõ điều còn thiếu",
  progressLabel: "Tiến độ tìm hiểu",
  questionProgress: (step: number, index: number, total: number) =>
    `Bước ${step} · Câu ${index}/${total}`,
  layerProgress: (step: number) => `Bước ${step} / 3`,
  answeredProgress: (answered: number, total: number) =>
    `${answered}/${total} câu đã hoàn thành`,
  privacyNote:
    "Câu hỏi tiếp theo chỉ dựa trên những điều bạn đã chia sẻ.",
  saving: "Đang lưu…",
  thinking: "Đang phân tích câu trả lời…",
  confirming: "Đang chuẩn bị bước phân tích…",
  saved: "Đã lưu",
  answerLegend: "Chọn câu trả lời",
  otherLabel: "Chia sẻ theo cách của bạn",
  selectionHint: (maximum: number) =>
    `Chọn tối đa ${maximum} gợi ý. “Khác” không tính vào giới hạn.`,
  continue: "Tiếp tục",
  back: "Quay lại",
  conflict:
    "Dự án đã thay đổi ở nơi khác. Tải lại trang để tiếp tục an toàn.",
  saveError: "Chưa thể lưu câu trả lời. Kiểm tra lựa chọn và thử lại.",
  layerComplete: (step: number) => `Đã hoàn tất bước ${step}`,
  nextLayerReady: "Sẵn sàng tìm hiểu sâu hơn",
  synthesisReady: "Sẵn sàng tổng hợp nhu cầu",
  advanceExplanation:
    "Những điều bạn vừa chia sẻ sẽ giúp chọn câu hỏi phù hợp hoặc hoàn thiện bản tổng hợp cuối.",
  openLayer: (step: number) => `Tiếp tục sang bước ${step}`,
  synthesize: "Phân tích tổng thể",
  reviewAnswers: "Xem lại câu trả lời",
  thinkingLabel: "Đang phân tích câu trả lời",
  preparingQuestions: "Đang chuẩn bị câu hỏi phù hợp với bạn",
  preparingSynthesis: "Đang kết nối các nhu cầu thành một bức tranh rõ ràng",
  thinkingDetail:
    "Quá trình có thể mất khoảng một phút. Hệ thống chỉ xử lý những câu trả lời bạn đã cung cấp.",
  resultEyebrow: (confidence: string) =>
    `Hồ sơ nhu cầu · Mức độ hoàn thiện ${
      confidence === "HIGH"
        ? "khá đầy đủ"
        : confidence === "MEDIUM"
          ? "cần bổ sung thêm"
          : "mới ở mức ban đầu"
    }`,
  resultTitle: "Chân dung nhu cầu của gia đình bạn",
  meaningfulMoments: "Khoảnh khắc có ý nghĩa",
  coreNeeds: "Nhu cầu cốt lõi",
  priorities: "Ưu tiên",
  tensions: "Điểm cần cân bằng",
  designPrinciples: "Nguyên tắc thiết kế",
  experienceDirections: "Hướng trải nghiệm",
  openQuestions: "Điều còn cần làm rõ",
  disclaimer:
    "Đây là hồ sơ nhu cầu và trải nghiệm, không phải mặt bằng hay bản vẽ kỹ thuật.",
  continueToAnalysis: "Tiếp tục đến phân tích",
  overviewStage: "Đang tìm hiểu nhu cầu",
  overviewJourneyStep: "Tìm hiểu nhu cầu",
  overviewLabel: "Hồ sơ nhu cầu",
  overviewProgressLabel: "Tiến độ tìm hiểu nhu cầu",
  overviewContinue: "Tiếp tục tìm hiểu nhu cầu",
  overviewViewProfile: "Xem hồ sơ nhu cầu",
  overviewComplete: "Đã tổng hợp nhu cầu",
  overviewLayerProgress: (
    step: number,
    answered: number,
    total: number,
  ) => `Bước ${step}/3 · ${answered}/${total} câu`,
  complete: "Hoàn thành",
  inProgress: "Đang làm",
  notStarted: "Chưa bắt đầu",
} as const;
